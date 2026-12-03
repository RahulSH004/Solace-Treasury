import NextAuth from 'next-auth'
import type { NextRequest } from 'next/server'
import { authOptions, authOrigin } from '@/app/lib/auth/options'
import { revokeSession } from '@/app/lib/auth/session'

const handler = NextAuth(authOptions)
const cacheControl = 'private, no-store'

function errorResponse(error: string, status: number) {
  return Response.json({ error }, { status, headers: { 'Cache-Control': cacheControl } })
}

async function auth(request: NextRequest, context: RouteContext<'/api/auth/[...nextauth]'>) {
  if (!authOrigin || !authOptions.secret) return errorResponse('Authentication unavailable', 503)

  // NextAuth v4 can infer its origin from forwarded headers in these environments.
  if (process.env.VERCEL ?? process.env.AUTH_TRUST_HOST) {
    const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
    const protocol = request.headers.get('x-forwarded-proto') === 'http' ? 'http:' : 'https:'
    if (host !== authOrigin.host || protocol !== authOrigin.protocol) {
      return errorResponse('Invalid authentication origin', 400)
    }
  }

  const { nextauth: [action, provider] } = await context.params
  const origin = request.headers.get('origin')
  if (request.method === 'POST' && origin && origin !== authOrigin.origin) {
    return errorResponse('Invalid authentication origin', 403)
  }
  if (request.method === 'POST' && action === 'signin' && provider === 'github' && request.nextUrl.search) {
    return errorResponse('Unexpected GitHub authorization parameters', 400)
  }

  let revocationFailed = false
  // NextAuth runs this event only after CSRF validation, but catches event errors.
  // Keep the result request-local so a failed revocation cannot appear successful.
  const handleRequest = request.method === 'POST' && action === 'signout'
    ? NextAuth({
      ...authOptions,
      events: {
        async signOut({ token }) {
          try {
            await revokeSession(token)
          } catch {
            revocationFailed = true
            console.error('[auth] SESSION_REVOCATION_FAILED')
          }
        },
      },
    })
    : handler
  const response = await handleRequest(request, context)
  if (revocationFailed) return errorResponse('Sign-out unavailable. Please try again.', 503)

  response.headers.set('Cache-Control', cacheControl)
  return response
}

export { auth as GET, auth as POST }
