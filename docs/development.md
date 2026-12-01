# Local development

Run web commands from `treasury-manager/`. The Phase 0 toolchain was Node 24.14.1 and pnpm 10.33.0. Use the [manifest](../treasury-manager/package.json) and [lockfile](../treasury-manager/pnpm-lock.yaml) for the app, and [Anchor.toml](../solana_agent_treasury/Anchor.toml) for the separate Yarn/Anchor project.

- `pnpm install --frozen-lockfile` installs the locked web dependencies when setup is needed.
- `docker compose up -d db` starts the [development PostgreSQL 16 service](../treasury-manager/docker-compose.yaml). The configured host port is 5433. Use an isolated volume and a local `DATABASE_URL` for baseline work.
- `pnpm dev` starts the app. `pnpm build` and `pnpm start` build and serve it in production mode.
- The [testing guide](testing.md) lists lint, type-check, Prisma validation, and program commands. [Verification](verification.md) records which checks ran.

Environment names only

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Server PostgreSQL connection and Prisma CLI datasource. |
| `GITHUB_ID`, `GITHUB_SECRET`, `NEXTAUTH_SECRET` | Existing GitHub OAuth and session configuration. Confirm the callback origin and `NEXTAUTH_URL` for the chosen runtime. |
| `GROQ_API_KEY` | Server-side model provider credential. |
| `NEXT_PUBLIC_PROGRAM_ID` | Public program ID used in the browser. Check it against the bundled IDL and target cluster. |

Use [repository approval rules](../AGENTS.md) before applying migrations. The current [provider](../treasury-manager/app/providers.tsx) targets devnet. Read the [blockchain guide](blockchain.md) before invoking any wallet or Anchor operation.
