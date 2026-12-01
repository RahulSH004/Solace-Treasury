# Architecture

The [Next.js root layout](../treasury-manager/app/layout.tsx) mounts shared session and wallet [providers](../treasury-manager/app/providers.tsx). The [landing page](../treasury-manager/app/page.tsx) opens a wallet-first workspace with dashboard, team, agent, and transactions screens under [the app route group](../treasury-manager/app/(app)/). The workspace redirect runs in the browser.

| API | Methods and responsibility |
| --- | --- |
| [Auth](../treasury-manager/app/api/auth/[...nextauth]/route.ts) | GET/POST for NextAuth |
| [Teams](../treasury-manager/app/api/teams/route.ts) | GET/POST/PUT/PATCH for team lookup, creation, PDA and token updates |
| [Members](../treasury-manager/app/api/members/route.ts) and [resolve](../treasury-manager/app/api/members/resolve/route.ts) | GET/POST to list and add members, GET to resolve a wallet |
| [Transactions](../treasury-manager/app/api/transactions/route.ts) and [status](../treasury-manager/app/api/transactions/[id]/status/route.ts) | GET/POST to list and draft, PATCH to update a record |
| [GitHub repositories](../treasury-manager/app/api/github/repos/route.ts) | GET to list repositories using a session token |
| [Agent command](../treasury-manager/app/api/agent/command/route.ts) | POST to run tool calls and optionally write a payment proposal |

Route handlers share [database services](../treasury-manager/app/lib/db/) with agent tools. The browser signs Anchor calls using the bundled [IDL](../treasury-manager/app/lib/idl.json). See [database](database-design.md), [authentication](authentication.md), [AI agent](ai-agent.md), and [blockchain](blockchain.md) for their respective boundaries.

## Current integration flow

The existing [NextAuth v4 implementation](authentication.md) uses GitHub OAuth to list repositories and can store the OAuth access token or a PAT on the team. [Prisma](database-design.md) persists Team, Member, and Transaction records. The [Groq agent](ai-agent.md) uses four tools: `get_github_prs`, `resolve_wallet`, `get_sol_price`, and `save_transaction`.

The browser derives a treasury PDA from the admin wallet and repository name, initializes it via Anchor, then stores its address in PostgreSQL. A payment starts as a pending database record. The browser wallet signs the transfer, and the browser makes a separate status update with the RPC signature. See the [chain lifecycle](blockchain.md) for the signer rules and reconciliation gaps.

Local Compose defines PostgreSQL on host port 5433. The web app has a default [Next config](../treasury-manager/next.config.ts). No tracked production hosting manifest or CI workflow was found. See [development](development.md) for setup and [verification](verification.md) for unverified deployment details. Proposed changes live in the [roadmap](../PLANS.md).
