# Decision log

| Status | Decision or observed precedent | Evidence |
| --- | --- | --- |
| Existing behavior | Browser wallets sign treasury instructions. The agent writes DB proposals. | [Blockchain](blockchain.md) and [AI agent](ai-agent.md) |
| Existing precedent | The Prisma client was committed in `3be1f54` as part of a production fix. | [Generated client](../treasury-manager/app/generated/prisma/) |
| Proposed | Identify accounts by immutable GitHub ID and prove an existing team's admin wallet before claiming it. | [GitHub App plan](../PLANS.md) |
| Open | Choose the account/session persistence model, define team permissions, and decide when to migrate legacy repository credentials. | [Authentication baseline](authentication.md) |

For future entries, record the status, date, decision, rationale, affected components, and verification evidence.
