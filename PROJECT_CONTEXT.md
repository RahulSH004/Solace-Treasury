# Solace project context

Solace helps Solana teams review GitHub contributions, draft payments with an AI agent, and execute transfers with a treasury admin wallet. The checkout is configured for devnet.

| Area | Audit baseline |
| --- | --- |
| Web | Next.js 16.2.4, React 19.2.4, TypeScript 5.9.3, Tailwind 4.2.4, NextAuth 4.24.14 |
| Database | Prisma 7.8.0, PostgreSQL 16 in local Compose |
| Agent | Groq SDK 1.2.0 with `llama-3.3-70b-versatile`, GitHub REST and CoinGecko |
| Chain | web3.js 1.98.4, browser Anchor 0.32.1, Rust anchor-lang 1.0.0, Solana 2.1.0 in Anchor configuration |

The approved Phase 0 reference is commit `3be1f54`. Versions come from the [web lockfile](treasury-manager/pnpm-lock.yaml), [Compose file](treasury-manager/docker-compose.yaml), [program manifest](solana_agent_treasury/programs/solana_agent_treasury/Cargo.toml), and [Anchor config](solana_agent_treasury/Anchor.toml). The legacy [README](Readme.md) describes earlier Claude and Anchor designs.

See [architecture](docs/architecture.md) for the component map, [verification](docs/verification.md) for the measured baseline, and [plans](PLANS.md) for upcoming work.
