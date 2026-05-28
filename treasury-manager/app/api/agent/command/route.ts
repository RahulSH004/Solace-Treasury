import Groq from 'groq-sdk'
import { NextRequest, NextResponse } from 'next/server'
import { toolDeclarations, executeTool } from '@/app/lib/agent/tools'
import { getTeamByAdminWallet } from '@/app/lib/db/team'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY! })

const rateLimitStore = new Map<string, { count: number; resetAt: number }>()

function checkRateLimit(wallet: string): boolean {
  const now = Date.now()
  const entry = rateLimitStore.get(wallet)
  if (entry && now < entry.resetAt) {
    if (entry.count >= 10) return false
    entry.count++
  } else {
    rateLimitStore.set(wallet, { count: 1, resetAt: now + 60_000 })
  }
  return true
}

async function callGroqWithRetry(
  payload: Parameters<typeof groq.chat.completions.create>[0],
  messages: any[]
) {
  let attempts = 0
  while (attempts <= 2) {
    try {
      return await groq.chat.completions.create(payload)
    } catch (err: any) {
      const isToolFail = err?.error?.error?.code === 'tool_use_failed'
      if (isToolFail && attempts < 2) {
        attempts++
        console.warn(`[Agent] tool_use_failed — retry attempt ${attempts}`)
        messages.splice(2)
        payload = { ...payload, messages }
        continue
      }
      throw err
    }
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { command, adminWallet } = body

    if (!command || !adminWallet) {
      return NextResponse.json(
        { error: 'command and adminWallet are required' },
        { status: 400 }
      )
    }

    if (!checkRateLimit(adminWallet)) {
      return NextResponse.json(
        { error: 'Too many requests — wait a minute before sending again' },
        { status: 429 }
      )
    }

    const team = await getTeamByAdminWallet(adminWallet)
    if (!team) {
      return NextResponse.json(
        { error: 'No team found for this wallet' },
        { status: 403 }
      )
    }

    // ── CHANGE 1: Add 3 new rules at the bottom of systemPrompt ─────
    const systemPrompt = `
      You are Solace, an AI treasury manager for a Solana-based team wallet.
      
      Team Context:
      - Team ID: ${team.id}
      - GitHub Repo: ${team.repoOwner}/${team.repoName}
      - Admin Wallet: ${adminWallet}
      
      Rules:
      - For "who are top contributors" or PR questions — ONLY call get_github_prs with teamId: ${team.id}, repoOwner: ${team.repoOwner}, repoName: ${team.repoName}. Do NOT call resolve_wallet for listing contributors.
      - For payments — call get_github_prs first if contributor is unknown, then resolve_wallet to get memberId, then get_sol_price, then save_transaction.
      - Call save_transaction with memberId from resolve_wallet — NEVER invent toWallet.
      - When calling get_github_prs always pass teamId: ${team.id}.
      - If get_github_prs returns an error about PAT — tell user to add GitHub PAT on Team page.
      - If resolve_wallet fails for a payment — say clearly that member is not registered in the team.
      - Always follow tool steps in order. Never skip steps.
      - Be concise in final response.
      
      CRITICAL SEQUENCING RULES:
      - NEVER call save_transaction in the same batch as resolve_wallet. They must be separate turns.
      - NEVER use placeholder strings like "member_id_from_resolve_wallet_result" — always use the actual ID returned.
      - Payment tool order is strict: each tool must be called in its own turn, waiting for the result before proceeding.
    `
    // ── END CHANGE 1 ─────────────────────────────────────────────────

    const messages: any[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: command }
    ]

    const tools = toolDeclarations.map(t => ({
      type: 'function' as const,
      function: {
        name: t.function.name,
        description: t.function.description,
        parameters: t.function.parameters
      }
    }))

    let finalResponse = ''
    let iterations = 0
    const MAX_ITERATIONS = 10

    while (iterations < MAX_ITERATIONS) {
      iterations++

      const result = await callGroqWithRetry(
        {
          model: 'llama-3.3-70b-versatile',
          messages,
          tools,
          tool_choice: 'auto'
        },
        messages
      )

      if (!result) {
        finalResponse = 'Agent failed to respond after retries. Please try again.'
        break
      }

      const message = (result as any).choices[0].message
      console.log('[Agent] Raw response:', JSON.stringify(message, null, 2))

      if (!message.tool_calls || message.tool_calls.length === 0) {
        finalResponse = message.content ?? ''
        break
      }

      messages.push(message)

      // ── CHANGE 2: Add _toolName tracking field to toolResults ───────
      const toolResults: any[] = []  // now stores { _toolName, role, tool_call_id, content }
      // ── END CHANGE 2 header ──────────────────────────────────────────

      for (const toolCall of message.tool_calls) {
        const name = toolCall.function.name
        let args: Record<string, any>

        try {
          args = JSON.parse(toolCall.function.arguments)
        } catch {
          toolResults.push({
            // ── no _toolName needed for error case
            role: 'tool' as const,
            tool_call_id: toolCall.id,
            content: JSON.stringify({ error: 'Invalid tool arguments' })
          })
          continue
        }

        // ── CHANGE 2: memberId injection before security overrides ────
        if (name === 'save_transaction') {
          // Check if resolve_wallet already ran in THIS same batch
          const resolveResult = toolResults.find(r => r._toolName === 'resolve_wallet')
          if (resolveResult) {
            const parsed = JSON.parse(resolveResult.content)
            if (parsed.memberId) {
              args.memberId = parsed.memberId
              console.log('[Agent] Injected real memberId:', parsed.memberId)
            }
          }
        }
        // ── END CHANGE 2 injection ────────────────────────────────────

        // Security overrides — always after injection so these can't be spoofed
        if (name === 'save_transaction') {
          args.initiatedBy = adminWallet
          args.teamId = team.id
        }

        console.log(`[Agent] Executing tool: ${name}`, args)
        const toolResult = await executeTool(name, args)
        console.log(`[Agent] Tool result: ${name}`, toolResult)

        // ── CHANGE 2: store _toolName alongside result for injection lookup
        toolResults.push({
          _toolName: name,              // ← internal tracking, stripped before sending to Groq
          role: 'tool' as const,
          tool_call_id: toolCall.id,
          content: JSON.stringify(toolResult)
        })
        // ── END CHANGE 2 ──────────────────────────────────────────────
      }

      // ── CHANGE 2: strip _toolName before pushing to messages ────────
      messages.push(...toolResults.map(({ _toolName, ...rest }) => rest))
      // ── END CHANGE 2 ─────────────────────────────────────────────────
      // Previously was: messages.push(...toolResults)
    }

    if (iterations >= MAX_ITERATIONS && !finalResponse) {
      finalResponse = 'Request took too many steps to complete. Try a simpler command.'
    }

    return NextResponse.json({
      message: finalResponse,
      teamId: team.id
    })

  } catch (error: any) {
    console.error('[POST /api/agent/command]', error)
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    )
  }
}