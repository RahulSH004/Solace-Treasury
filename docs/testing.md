# Development and verification commands

Run web commands from `treasury-manager/`. The audit environment had Node 24.14.1 and pnpm 10.33.0. The [manifest](../treasury-manager/package.json) and [lockfile](../treasury-manager/pnpm-lock.yaml) are the web toolchain references.

| Command | Use and baseline |
| --- | --- |
| `pnpm install --frozen-lockfile` | Install the locked web dependencies. |
| `docker compose up -d db` | Start disposable local Postgres using the [Compose config](../treasury-manager/docker-compose.yaml). |
| `pnpm dev` | Start the Next.js dev server. |
| `pnpm build` and `pnpm start` | Build and serve the production app. Build and runtime were not verified in Phase 0. |
| `pnpm lint` | Run ESLint. Phase 0 reported 39 errors and 11 warnings. |
| `pnpm exec tsc --noEmit --incremental false` | Type-check without incremental output. Passed in Phase 0. |
| `DATABASE_URL=postgresql://placeholder@127.0.0.1:1/placeholder pnpm exec prisma validate` | Check schema with a placeholder datasource, without applying migrations. Passed in Phase 0. |

Use a local `DATABASE_URL` for DB-backed app work and see [authentication](authentication.md), [blockchain](blockchain.md), and [AI agent](ai-agent.md) for integration configuration. The agent route reads server-only `GROQ_API_KEY`. There is no tracked web test script.

From `solana_agent_treasury/`, `yarn lint` checks formatting, `anchor build` builds the program, and `anchor test` invokes the configured [ts-mocha suite](../solana_agent_treasury/tests/solana_agent_treasury.ts). The checked-in [Anchor provider](../solana_agent_treasury/Anchor.toml) targets devnet. Before running transaction-producing tests, confirm an explicitly isolated local validator and disposable signer, and follow [AGENTS.md](../AGENTS.md). From the repo root, `cargo test --manifest-path solana_agent_treasury/programs/solana_agent_treasury/Cargo.toml` runs Rust tests. The tracked Rust test file is empty. These contract commands were not verified in Phase 0.
