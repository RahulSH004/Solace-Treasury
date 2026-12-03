# Local development

Run web commands from `treasury-manager/`. The Phase 0 toolchain was Node 24.14.1 and pnpm 10.33.0. Use the [manifest](../treasury-manager/package.json) and [lockfile](../treasury-manager/pnpm-lock.yaml) for the app, and [Anchor.toml](../solana_agent_treasury/Anchor.toml) for the separate Yarn/Anchor project.

- `pnpm install --frozen-lockfile` installs the locked web dependencies when setup is needed.
- Use the [isolated local database](#isolated-local-database) for runtime verification. The [legacy Compose service](../treasury-manager/docker-compose.yaml) uses port 5433 and the existing volume.
- `pnpm dev` starts the app. `pnpm build` and `pnpm start` build and serve it in production mode. Supply the explicit local database override when using any of these commands for local verification.
- The [testing guide](testing.md) lists lint, type-check, Prisma validation, and program commands. [Verification](verification.md) records which checks ran.

Environment names only

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Server PostgreSQL connection and Prisma CLI datasource. |
| `GITHUB_ID`, `GITHUB_SECRET`, `NEXTAUTH_SECRET` | Existing GitHub OAuth and session configuration. Confirm the callback origin and `NEXTAUTH_URL` for the chosen runtime. |
| `GROQ_API_KEY` | Server-side model provider credential. |
| `NEXT_PUBLIC_PROGRAM_ID` | Public program ID used in the browser. Check it against the bundled IDL and target cluster. |

Use [repository approval rules](../AGENTS.md) before applying migrations. The current [provider](../treasury-manager/app/providers.tsx) targets devnet. Read the [blockchain guide](blockchain.md) before invoking any wallet or Anchor operation.

## Isolated local database

The verified fixture uses the cached PostgreSQL 16 image, container `solace-phase21-pg`, volume `solace-phase21-pgdata`, and loopback binding `127.0.0.1:55433:5432`. Port 15432 is the fallback if a Windows exclusion prevents using 55433. See the [Phase 2.2 recovery record](verification.md#2026-12-02-resumption) before provisioning or replacing the fixture.

From WSL, check both operating systems before provisioning:

```bash
ss -H -ltn 'sport = :55433'
/mnt/c/Windows/System32/netsh.exe interface ipv4 show excludedportrange protocol=tcp
/mnt/c/Windows/System32/netstat.exe -ano -p tcp
```

Confirm the intended port is outside the Windows ranges and has no Windows or WSL listener before provisioning a new container. Use these commands to start the existing fixture and check readiness.

```bash
(
  set -e
  test "$(docker inspect --format '{{with index .HostConfig.PortBindings "5432/tcp"}}{{with index . 0}}{{.HostIp}}:{{.HostPort}}{{end}}{{end}}' solace-phase21-pg)" = '127.0.0.1:55433'
  docker start solace-phase21-pg
  pg_isready -h 127.0.0.1 -p 55433
)
```

After verifying the fixture, keep its `DATABASE_URL` in an ignored, mode-0600 file named `treasury-manager/.env.solace-dev.local`. Store a single shell-compatible assignment with the fixture password percent-encoded for use in a URL. Preserve the production `.env`. After the local URL has passed the [target checks](verification.md#isolated-startup-and-target-checks), create the override from that same shell, with tracing off:

```bash
(set +x; set -C; umask 077; printf 'DATABASE_URL=%s\n' "${DATABASE_URL:?}" > .env.solace-dev.local)
```

From `treasury-manager/`, use a fresh Bash shell and load the trusted local file before invoking the app or Prisma. The guard exits if the file is missing or the URL differs from the approved target. Provider settings below are placeholders for local HTTP checks.

```bash
set -e
set +x
unset DATABASE_URL DOTENV_CONFIG_PATH DOTENV_CONFIG_OVERRIDE
test "$(stat -c '%a' .env.solace-dev.local)" = 600
test "$(wc -l < .env.solace-dev.local)" = 1
rg -q '^DATABASE_URL=postgresql://solace_dev:[A-Za-z0-9._~%-]+@127\.0\.0\.1:55433/solace_dev$' .env.solace-dev.local
set -a
. ./.env.solace-dev.local
set +a
node <<'JS'
try {
  const url = new URL(process.env.DATABASE_URL)
  if (url.protocol !== 'postgresql:' || url.host !== '127.0.0.1:55433'
      || url.pathname !== '/solace_dev' || url.username !== 'solace_dev'
      || !url.password || url.search || url.hash) process.exit(1)
} catch {
  process.exit(1)
}
JS
export GITHUB_ID=local-placeholder GITHUB_SECRET=local-placeholder GROQ_API_KEY=local-placeholder
export NEXTAUTH_SECRET="$(openssl rand -hex 32)"
export NEXTAUTH_URL=http://127.0.0.1:3412
pnpm dev --webpack --hostname 127.0.0.1 --port 3412
```

Use the same environment-loading block through the Node guard for Prisma commands in a separate shell. Before applying migrations, also verify the live container mapping and database identity as described in the [recovery runbook](verification.md#isolated-startup-and-target-checks).

Stop Next.js with Ctrl+C in its terminal, then stop the isolated database while retaining its volume:

```bash
docker stop solace-phase21-pg
```

## Manual GitHub App login for Phase 4B

Use a dedicated development GitHub App. In its settings, register the exact callback `http://127.0.0.1:3412/api/auth/callback/github`. Save its client ID and client secret as `GITHUB_APP_CLIENT_ID` and `GITHUB_APP_CLIENT_SECRET` in the ignored `treasury-manager/.env.development.local`. Keep the local database URL in the separate override described above.

1. From `treasury-manager/`, follow the isolated database guard above through the Node URL check. Then run the following with shell tracing off.

   ```bash
   test -s .env.development.local
   rg -q '^GITHUB_APP_CLIENT_ID=.+$' .env.development.local
   rg -q '^GITHUB_APP_CLIENT_SECRET=.+$' .env.development.local
   unset GITHUB_APP_CLIENT_ID GITHUB_APP_CLIENT_SECRET
   export NEXTAUTH_SECRET="$(openssl rand -hex 32)"
   export NEXTAUTH_URL=http://127.0.0.1:3412
   export VERCEL= AUTH_TRUST_HOST=
   pnpm dev --webpack --hostname 127.0.0.1 --port 3412
   ```

2. Visit `http://127.0.0.1:3412/api/auth/signin` and select GitHub. On the GitHub page, verify it is the development App and authorize the request. The browser should return via the registered loopback callback.
3. Open `http://127.0.0.1:3412/api/auth/session`. Expect the Solace user ID, GitHub display name and expiry. Repeat in a second browser profile and verify the Solace user ID matches.
4. In one profile, open `http://127.0.0.1:3412/api/auth/signout` and confirm. Refresh the session endpoint in both profiles and expect an empty object. Sign in again to verify the same Solace account still works.
