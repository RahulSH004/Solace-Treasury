# Security model

## Required boundaries

Future protected routes must verify the server-side session, load the target resource and its team, and enforce the caller's permission for the operation. A client-provided wallet address is an identifier. Wallet ownership requires verified proof. The Anchor program separately checks the signer for spending.

Treat API responses, repository text, prices, model tool arguments, and AI payment instructions as untrusted data. Proposed payouts require independent validation and human approval before execution. Keep provider credentials server-side and keep secret values out of output. [Approval boundaries](../AGENTS.md) · [Signing and retry review](blockchain.md)

## Prioritized Phase 0 findings

| Priority | Verified gap | Direction |
| --- | --- | --- |
| P0 | Team, member, transaction, and agent routes generally trust submitted wallet/team identifiers. Team token attachment checks a session token without checking ownership of the target team. | Enforce session identity and resource-specific team access. [Current auth](authentication.md) |
| P0 | GitHub tokens are exposed in browser-readable sessions and copied into a team field. Model-supplied scope can select credentials and repository data, and raw tool results are logged. | Keep credentials server-side, derive scope from the authorized team, and redact logs. [Current agent](ai-agent.md) |
| P0 | Status updates lack server-side receipt verification. RPC and database writes can diverge, leaving duplicate execution risk during a retry. | Verify confirmed receipts against the proposal and reconcile uncertain sends. [Current chain flow](blockchain.md) |
| P1 | Floating-point amounts, inconsistent validation, and raw PDA balances undermine payment and spendable balance accuracy. Process-local limits key on a supplied wallet and proposal writes lack idempotency. | Validate exact lamports, use authorized rate-limit keys, and make proposal writes idempotent. [Database](database-design.md) · [Agent](ai-agent.md) |
| P1 | Local validator artifacts include a tracked faucet keypair file. Its usage is unverified. | Confirm fixture-only use without printing the key. [Ledger directory](../solana_agent_treasury/test-ledger/) |

Priorities reflect source review. Exposure in deployed environments remains unverified.
