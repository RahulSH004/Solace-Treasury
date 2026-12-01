# AI agent

The [command handler](../treasury-manager/app/api/agent/command/route.ts) accepts a command and wallet address, resolves the team, and runs up to ten Groq tool-call iterations. The process-local limiter allows ten requests per minute per submitted wallet string. The [chat page](../treasury-manager/app/(app)/agent/page.tsx) holds display history locally.

The [tool dispatcher](../treasury-manager/app/lib/agent/tools.ts) can list merged contributors from the first 100 closed GitHub PRs, resolve a member wallet, fetch CoinGecko SOL/USD pricing, and save a pending payment record. A draft can be reviewed and signed through the separate [chain workflow](blockchain.md).

Known gaps include model-supplied scope for repository/member lookup, prompt-based tool sequencing, raw tool logs, no explicit date filter for PR ranking, and no idempotency key for writes repeated across retries. The desired boundary is a server-authorized team context with validated tool arguments, exact payout amounts, sanitized logs, and idempotent proposal creation. GitHub text and prices are untrusted data under [AGENTS.md](../AGENTS.md).
