# Decision log

| Status | Decision or observed precedent | Evidence |
| --- | --- | --- |
| Existing behavior | Browser wallets sign treasury instructions. The agent writes DB proposals. | [Blockchain](blockchain.md) and [AI agent](ai-agent.md) |
| Existing precedent | The Prisma client was committed in `3be1f54` as part of a production fix. | [Generated client](../treasury-manager/app/generated/prisma/) |
| Approved Phase 3 | Identify accounts by immutable GitHub ID and prove an existing team's admin wallet before claiming it. | [GitHub App plan](../PLANS.md) |
| Approved Phase 3 | Keep NextAuth v4 with a durable User, an eight-hour absolute JWT deadline and session-version revocation. Use one GitHub App per environment and release identity, wallet authorization and installation-backed repo access together. Retire legacy OAuth/PAT credentials separately after cutover. | [GitHub App design](decisions/github-app-auth.md) |
| Confirmed 2026-12-01 | Treat the existing Neon URL as production. Supply an explicit loopback URL for local database verification so Next.js and Prisma use the same fixture. | [Database environment recovery](verification.md#phase-21--database-environment-recovery) |
| Confirmed 2026-12-02 | Reuse the verified PostgreSQL 16 fixture on loopback port 55433 and retain its dedicated volume. Reserve 15432 as the fallback if a Windows port conflict returns. | [Phase 2.2 resumption](verification.md#2026-12-02-resumption) |

For future entries, record the status, date, decision, rationale, affected components, and verification evidence.
