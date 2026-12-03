# Verification baseline

Approved Phase 0 reference — `3be1f54`. Exact check commands are in [testing](testing.md).

| Check | Phase 0 result |
| --- | --- |
| TypeScript | Passed. |
| Prisma schema validation | Passed with a placeholder datasource. No migration was applied by the check. |
| ESLint | Failed with 39 errors and 11 warnings. |
| Production build and application runtime | Unverified. |
| Live database and deployment | Unverified, including applied migrations and deployed program state. |
| Anchor tests | Unrun because the checked-in configuration targets devnet and the suite sends transactions. |

## Phase 2 plan

1. Record the checkout, tool versions, and available local prerequisites. Rerun type-checking, schema validation, and lint. Record any change from the baseline without fixing lint as part of verification.
2. Run the production build with local settings and capture the result. If it builds, start it and smoke-check the landing page and wallet-disconnected navigation. Use disposable fixtures or mocked providers for DB and external-service checks.
3. Inspect local PostgreSQL configuration before connecting and keep the live environment out of the baseline. If an isolated schema must be provisioned using migrations, obtain explicit approval before applying them.
4. Compare the program ID in the source, IDL, and configuration. Verify build prerequisites. Keep the Anchor RPC suite unrun until a local-only provider, disposable signer, and explicit authorization for its signed transactions are in place.
5. Record command, target environment, exit status, diagnostics, and unverified coverage in [progress](progress.md).

## Phase 2 results

Checks ran from the WSL2 checkout at `e0800d0`, with application and program sources matching `3be1f54`.

| Check | Result | Evidence |
| --- | --- | --- |
| WSL2 and web tools | PASSED | Linux 6.18.33.2-microsoft-standard-WSL2, x86_64. Node 24.14.1, pnpm 10.33.0, Yarn 1.22.22. |
| Rust and chain tools | PASSED | Rust and Cargo 1.94.1, Agave Solana CLI 2.1.0, Anchor CLI 1.0.0. `solana-test-validator` is on PATH. |
| Docker and Compose | BLOCKED | Docker, Compose, and Podman were absent. The tracked Compose config specifies PostgreSQL 16, host port 5433, and a persistent volume. |
| Dependency consistency | PASSED | All 35 direct manifest specifiers and installed versions match the importer in the pnpm lockfile. The installed lock snapshot is byte-identical. |
| Environment presence | PASSED | `DATABASE_URL`, `GITHUB_ID`, `GITHUB_SECRET`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `GROQ_API_KEY`, and `NEXT_PUBLIC_PROGRAM_ID` are present in the effective development and production inputs. Presence checks do not establish credential validity. |
| Database connectivity | BLOCKED | Local `pg_isready` returned no response on 5432 and 5433 even outside the sandbox. PostgreSQL client 16.15 is installed. The configured URL is non-loopback, and its ownership, sharing, and disposability are unverified. The configured target was not contacted. |
| Migration status | NOT RUN | No confirmed safe database target. The second migration adds required `Team.repoOwner` without a default or backfill and can fail on populated tables. The third adds a nullable GitHub token field. |
| TypeScript | PASSED | `pnpm exec tsc --noEmit --incremental false` exited 0, matching Phase 0. |
| Prisma | PASSED | `pnpm exec prisma validate` exited 0 with a placeholder loopback datasource, matching Phase 0. |
| ESLint | FAILED | `pnpm lint --format json` exited 1 with the unchanged baseline of 39 errors and 11 warnings. Errors consist of 34 explicit `any` and 5 synchronous state updates in effects. Warnings consist of 7 unused variables and 4 missing hook dependencies. |
| Initial production build | FAILED | `pnpm build` could not fetch Geist from Google Fonts in the sandbox. The import is in [app/layout.tsx](../treasury-manager/app/layout.tsx), with the failure reported in the generated Geist CSS module. |
| Production build retry | PASSED | The same command passed outside the sandbox with development placeholders and network access. Compilation, build-time TypeScript, and prerendering completed. Google Fonts was the observed external build dependency. The successful build used placeholder database and provider values. |
| Initial development startup | BLOCKED | The sandbox denied binding loopback. |
| Development startup retry and first request | FAILED | Outside the sandbox, `pnpm dev --webpack --hostname 127.0.0.1 --port 3412` reported ready, but its first page request timed out. The production server was verified separately. |
| Production startup, landing and workspace HTTP | PASSED | `pnpm start --hostname 127.0.0.1 --port 3413` became ready. `/` and `/dashboard` served HTML with HTTP 200. The workspace status confirms the shell loads. Its client-side wallet redirect was not exercised. |
| Production auth and input checks | PASSED | `/api/auth/providers` listed GitHub, `/api/auth/session` returned an empty JSON session, and `/api/github/repos` returned 401. Omitted wallet fields on team and transaction lookups and an empty agent command returned 400. The team response passed on a targeted rerun after correcting the smoke check’s expected error text. |
| Browser wallet redirect, real provider calls and DB-backed routes | NOT RUN | Smoke checks used HTTP with placeholder credentials and no database server. GitHub authorization, Groq, CoinGecko, and wallet RPC were not called. |
| Program address and PDA | PASSED | Rust, Anchor.toml, checked-in IDL and configured public browser program ID agree. The three instructions have matching treasury seed order and admin signer metadata. The frontend initialization uses the same UTF-8 seed bytes and Rust limits the name to 32 bytes. |
| Anchor build and tests | NOT RUN | The JS suite contains signed create, deposit, and transfer cases. The checked-in target is devnet. The Rust test file is empty. No validator, deployment, airdrop, or signed transaction was used. |
| Ledger tracking review | PASSED | Git tracks `faucet-keypair.json`, `validator-1777151339763.log`, the `validator.log` symlink, and a tower binary under [test-ledger](../solana_agent_treasury/test-ledger/). Git attributes the faucet file to `f989096` (2026-04-25). Only metadata and references were inspected. Actual key use remains unverified. |

### Database follow-up requiring approval

Use the [isolated PostgreSQL 16 fixture runbook](#isolated-startup-and-target-checks) and check the [Phase 2.2 recovery record](#2026-12-02-resumption) for the current fixture state before running migration commands.

### Chain follow-up requiring separate approval

For a future local-only run, build the SBF artifact, generate a disposable signer outside the repository, and start `solana-test-validator` on loopback with a fresh temporary ledger, the program preloaded at genesis, and genesis funds assigned only to the disposable signer. Confirm the RPC endpoint is the new local validator before running `anchor test --skip-build --skip-deploy --skip-local-validator --provider.cluster http://127.0.0.1:18899 --provider.wallet "$SOLACE_TEST_WALLET_PATH"`. Obtain explicit approval before the signed suite. The existing ledger and faucet key are unsuitable as fixtures until provenance is established. Verify fixture-only use with the maintainer. If the tracked key was reused for any live authority or wallet, treat it as exposed and arrange rotation under separate approval.

## Phase 2.1 — Database Environment Recovery

Read-only checks on 2026-12-01 from the Ubuntu WSL2 checkout. The maintainer confirmed that the existing non-loopback `DATABASE_URL` belongs to the Neon production deployment. The Neon endpoint was never contacted.

| Area | Findings |
| --- | --- |
| Database and environment files | The only project Compose file is [treasury-manager/docker-compose.yaml](../treasury-manager/docker-compose.yaml). No project Dockerfile or Compose override was found. Prisma uses [prisma.config.ts](../treasury-manager/prisma.config.ts), [schema.prisma](../treasury-manager/prisma/schema.prisma), and the [migration directory](../treasury-manager/prisma/migrations/). The only project environment file found was the ignored `treasury-manager/.env`. |
| Checked-in PostgreSQL configuration | Service `db` uses `postgres:16`, database `treasury`, container `treasury-pg`, restart policy `unless-stopped`, and host port 5433 mapped to container port 5432. Logical named volume `treasury_pg_data` mounts at `/var/lib/postgresql/data`. |
| Docker in WSL | Docker CLI and server 27.5.1 and Compose v2.32.4-desktop.1. Both `docker compose` and `docker-compose` resolve to Docker Desktop’s WSL tools. The sandbox denied access to the Docker socket. An approved read-only retry reached the daemon using the default context. |
| Live Solace container | `docker ps -a`, `docker compose ls --all`, and `docker volume ls` showed `treasury-manager` running one service. Targeted inspection confirmed `treasury-pg` uses this checkout’s Compose file and the local volume `treasury-manager_treasury_pg_data`. Its configured database identifier matches the Compose file. The port is published on `0.0.0.0:5433`. `pg_isready -q -h 127.0.0.1 -p 5433` exited 0 without authenticating or querying data. |
| Isolation prerequisites | Docker already has the same `postgres:16` image locally. The proposed `solace-phase21-pg` container and `solace-phase21-pgdata` volume were absent. No WSL listener was observed on port 55433 during inspection. |
| Environment loading | Installed Next.js and dotenv loaders both picked up the non-loopback URL from `.env` when no process override was supplied. A placeholder loopback URL supplied through the process environment took precedence in both loaders. No connection was made during these checks. |
| Static checks | From `treasury-manager/`, `pnpm exec tsc --noEmit --incremental false` and `DATABASE_URL=postgresql://placeholder@127.0.0.1:1/placeholder pnpm exec prisma validate` both exited 0. Container creation, database initialization, migration status against a server, migration application, and DB-backed app checks remain unrun. |
| Runbook checks | Bash syntax passed for all four command blocks. In a disconnected loader test, the URL guard accepted a synthetic loopback fixture URL and silently rejected missing, non-loopback, and option-bearing URLs. |

### Reuse and environment setup

The existing container is reachable, but its volume contents, migration history, and suitability for disposable work are unverified. Reuse it only after the operator confirms that it holds disposable fixtures, confirms its schema and migration state through approved local checks, and resolves the all-interface port binding for isolated use. Until then, leave it running as found. The procedure below reuses the cached PostgreSQL 16 image with a dedicated volume and loopback port when isolation cannot be established on the existing instance. Use one of these paths for development.

- **Local development.** Supply the fixture `DATABASE_URL` explicitly to both Prisma and Next.js from the same shell. Use separate development provider settings when running provider-backed tests. If a private `.env.development.local` is later added, Next.js can use it for development, while Prisma CLI still needs an explicit process override. Apply the same explicit local URL to `pnpm build` and `pnpm start` when rehearsing production mode locally.
- **Production.** Preserve the existing ignored `treasury-manager/.env` and the Neon deployment settings. Inject the Neon URL through the deployment’s production environment configuration. Keep the fixture URL out of deployment settings.

Next.js resolves variables from `process.env`, then `.env.<mode>.local`, `.env.local`, `.env.<mode>`, and `.env`, for development and production. The CLI configuration imports `dotenv/config`, which loads the working directory’s `.env` by default and preserves already-set process values by default. [The application Prisma adapter](../treasury-manager/app/lib/prisma.ts) imports the same dotenv loader and passes `process.env.DATABASE_URL` to `PrismaPg`. Running a bare Prisma command from the app directory can therefore select Neon even when Next.js has a mode-specific override.

### Isolated startup and target checks

For a fresh fixture, check Windows TCP exclusions and both listener lists using the [development runbook](development.md#isolated-local-database). Start the cached `postgres:16` image with `--pull=never`, container `solace-phase21-pg`, named volume `solace-phase21-pgdata` at `/var/lib/postgresql/data`, and binding `--publish 127.0.0.1:55433:5432`. Supply a private, mode-0600 Docker env file with `POSTGRES_DB=solace_dev`, `POSTGRES_USER=solace_dev`, and a dedicated random password. When reusing an initialized volume, retain its credentials. For an existing container, check its state and volume attachments, and obtain approval before removing the container record. Keep the named volume. If Windows blocks 55433 and recovery has been approved, recheck 15432 on Windows and WSL before switching the binding and updating the override and its target guards.

Check readiness, mapping, and the mounted volume before connecting.

```bash
pg_isready -h 127.0.0.1 -p 55433
test "$(docker port solace-phase21-pg 5432/tcp)" = '127.0.0.1:55433'
test "$(docker inspect --format '{{range .Mounts}}{{.Name}} {{.Destination}}{{end}}' solace-phase21-pg)" \
  = 'solace-phase21-pgdata /var/lib/postgresql/data'
```

Use a private password source for the authenticated check. From a shell holding the dedicated fixture password in `solace_pg_password`, confirm the next query returns `t` before applying the initial migrations. It checks the role, database, version, and the absence of public relations, routines, and standalone types.

```bash
env -i PATH="$PATH" PGPASSWORD="${solace_pg_password:?}" \
  psql -X -w -At -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 55433 -U solace_dev -d solace_dev <<'SQL'
SELECT current_database() = 'solace_dev'
  AND current_user = 'solace_dev'
  AND current_setting('server_version_num')::integer / 10000 = 16
  AND to_regnamespace('public') IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM pg_class WHERE relnamespace = to_regnamespace('public'))
  AND NOT EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = to_regnamespace('public'))
  AND NOT EXISTS (SELECT 1 FROM pg_type WHERE typnamespace = to_regnamespace('public'));
SQL
```

Set the isolated URL for port 55433 and write and load the override using the [development runbook](development.md#isolated-local-database). With the guarded URL exported, from `treasury-manager/` verify that the loaders retain the supplied target.

```bash
DOTENV_CONFIG_QUIET=true NODE_ENV=development node - <<'JS'
const { createRequire } = require('node:module')
const supplied = process.env.DATABASE_URL
if (!supplied) process.exit(1)
const quiet = { info() {}, error() {} }
createRequire(require.resolve('next/package.json'))('@next/env').loadEnvConfig(process.cwd(), true, quiet)
if (process.env.DATABASE_URL !== supplied) process.exit(1)
require('dotenv/config')
if (process.env.DATABASE_URL !== supplied) process.exit(1)
console.log('Next.js and dotenv retained the isolated local target.')
JS
pnpm exec prisma validate
pnpm exec prisma migrate status
```

A fresh database may return a nonzero migration status because the three repository migrations are pending. Inspect the result before proceeding. An authentication failure, a different target, or unexpected migration history requires investigation. With explicit migration approval and the same guarded environment, deploy and inspect status again.

```bash
pnpm exec prisma migrate deploy
pnpm exec prisma migrate status
pnpm exec prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code
```

After a clean schema diff, run the local development server and DB-backed smoke checks against the fixture. Confirm HTTP responses for the landing page, providers, unauthenticated session, validation errors, and the Team, Member, and Transaction APIs. Use synthetic rows for writes and confirm persistence in the isolated database with a direct read.

### Migration compatibility

- `20260425131356_add` creates the initial PostgreSQL schema. `20260425165351_add` adds `Team.repoOwner TEXT NOT NULL` without a default or backfill and adds indexes. A fresh database should apply both in sequence before fixture insertion. A database with pre-existing teams that still needs the second migration can fail on the required column.
- `20260516163540_add_github` adds nullable `Team.githubAccessToken`. The current schema, team creation, and Prisma client expect `repoOwner`. Dashboard and agent callers use it as a GitHub repository owner. A populated legacy database needs an approved, verified owner backfill and a rollout that accounts for its actual schema and migration history. The Neon migration state remains unknown.

## Phase 2.2 — Isolated Local Database Initialization and Runtime Verification

Attempted on 2026-12-01 from Ubuntu WSL2 at `e0800d0`. The approved target was the cached `postgres:16` image, container `solace-phase21-pg`, volume `solace-phase21-pgdata` mounted at `/var/lib/postgresql/data`, and database and role `solace_dev`. The requested binding was `127.0.0.1:55433` to container port `5432`. Setup stopped at the Windows port bind error.

| Check | Result | Evidence |
| --- | --- | --- |
| Initial preflight | PASSED IN WSL | The container, volume, and ignored override file were absent. There was no WSL listener on 55433. The cached linux/amd64 image was present. |
| Fixture creation | BLOCKED | A dedicated volume and a container record were created using `--pull=never`. Docker rejected the port bind and exited 125 before the container started. |
| Windows port check | BLOCKER CONFIRMED | Windows `netsh.exe interface ipv4 show excludedportrange protocol=tcp` listed TCP ports `55412–55511`, which includes `55433`. The filtered Windows `netstat` output showed no listener on 55433. |
| Database readiness, identity and empty schema | NOT VERIFIED | The container is in `created` state with no recorded start. A follow-up readiness probe showed no response on WSL loopback. Authenticated connectivity and public-schema inspection were skipped. |
| Environment and migrations | NOT RUN | The credential scratch file was removed. The ignored local override was never written, and the existing `.env` was left in place. Target verification, both migration status checks, migration deployment and Prisma validation were gated on successful database startup. |
| Schema verification | NOT RUN | The `Team`, `Member`, and `Transaction` tables and their constraints could not be inspected. |
| Development server and HTTP | NOT RUN | Startup, responsiveness, landing page, providers, unauthenticated session, error handling, and DB-backed route checks were gated on the verified local database. No synthetic rows were added. |

Docker reported:

```text
Ports are not available: exposing port TCP 127.0.0.1:55433 -> 127.0.0.1:0: listen tcp 127.0.0.1:55433: bind: An attempt was made to access a socket in a way forbidden by its access permissions.
```

The fixture container and volume were left in place. Read-only inspection confirmed that `treasury-pg` is still running with its original `treasury-manager_treasury_pg_data` mount. Neon was never contacted. No external provider requests or blockchain transactions were made.

### 2026-12-02 resumption

| Check | Result | Evidence |
| --- | --- | --- |
| Replacement port 15432 | PASSED | Windows reported 10 IPv4 TCP exclusion ranges. None included 15432. Windows and WSL showed no listener on 15432, and each accepted a loopback bind. |
| Original container state | REUSED | The same container record created on 2026-12-01 was running on `127.0.0.1:55433`. Docker recorded a start at 07:34:20 UTC on 2026-12-02. The maintainer approved reuse after authenticated identity and empty-schema checks. |
| Volume isolation | PASSED | Only `solace-phase21-pg` references the local `solace-phase21-pgdata` volume created in the failed attempt. It remains mounted at `/var/lib/postgresql/data`. The fixture image ID matches the cached Linux/amd64 `postgres:16` image. |
| Existing Compose container | OBSERVED | `treasury-pg` was already exited and still referenced `treasury-manager_treasury_pg_data`. |
| Database identity and readiness | PASSED | `pg_isready` accepted connections. Authenticated TCP on 55433 and the in-container connection returned the same PostgreSQL cluster identifier. The TCP connection reported database and role `solace_dev` and PostgreSQL 16. Invalid credentials were rejected. The public schema had no relations, routines or types, and no additional nondefault schemas or databases were found. |
| Local environment | PASSED | The ignored `treasury-manager/.env.solace-dev.local` was created with mode 0600. Next.js and dotenv retained the supplied loopback target. Prisma reported the same host, port, database and schema. The production `.env` hash remained unchanged. |
| Migration and schema | PASSED | From `treasury-manager/`, `pnpm exec prisma validate` passed. The initial `migrate status` reported the three expected pending migrations with exit 1. `migrate deploy` applied `20260425131356_add`, `20260425165351_add`, and `20260516163540_add_github`. The final status exited 0, and PostgreSQL recorded three completed migrations. `migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code` exited 0 with no drift. |
| Development HTTP | PASSED | `pnpm dev --webpack --hostname 127.0.0.1 --port 3412` became ready. The first landing request took about 41 seconds and returned 200. The dashboard, GitHub provider listing and empty session returned 200. The unauthenticated repos request returned 401. Missing team and transaction input and an empty agent command returned 400. |
| Database-backed APIs | PASSED | A missing team returned 404. Team, Member and Transaction creation returned 201. Team and Member duplicate requests returned 409. Team lookup, member listing and resolution, and transaction listing returned 200. Direct SQL confirmed one linked synthetic team, member and unsigned `PENDING` proposal from the smoke run in the isolated database. |

The development server was stopped after verification. The fixture and its smoke rows were retained for local use on 55433. Port 15432 remains the fallback. Live provider login, browser wallet behavior and signed chain flows were outside this run. [Development runbook](development.md#isolated-local-database)

## Phase 4A — GitHub App identity

| Check | Result |
| --- | --- |
| Local fixture preflight | Docker port and dedicated volume matched the Phase 2.2 record. Authenticated PostgreSQL 16 database and role were both `solace_dev`. The TCP cluster identifier matched the container. Three migrations were complete and the pre-change Prisma diff was empty. |
| Additive migration | Reviewed `20261202090000_add_user_identity`. SQL creates `User` and its unique GitHub ID index. Deployment on `127.0.0.1:55433/solace_dev` succeeded. All four migrations are complete and the post-change schema diff was empty. Counts and row digests matched for the existing Team, Member and Transaction records, one each. |
| Prisma | Schema validation passed. The committed client was regenerated with Prisma 7.8.0. |
| TypeScript | The baseline reproduced Next.js rejecting the extra `authOptions` route export. TypeScript passed immediately after configuration extraction. |
| Production build | The sandbox initially blocked the existing Geist font fetch. `pnpm build` passed with approved network access and the guarded local database URL. |
| Live OAuth | The automated suite used simulated GitHub responses. The developer later confirmed live login during Phase 4B. |
| Final TypeScript | `pnpm exec tsc --noEmit --incremental false` passed after the implementation and production build. |
| Mocked GitHub and local PostgreSQL | After loading the guarded local environment and building, `node --test tests/github-auth.test.cjs` passed against the production server. The suite covered concurrent first login, repeat login, login rename, username reuse by a different ID, missing and private email, denied consent, invalid state, missing and mismatched PKCE, malformed profile and a PostgreSQL error during upsert. Successful test runs leave two synthetic users per run. |
| Credential checks | The mock verified client authentication and the exact callback URI and PKCE verifier. The test decoded the JWT and checked the browser session allowlist, fixed deadline, absence of credential values in application logs, rejection of injected authorization scopes, repository setup's 503 and the disabled legacy PAT/attachment endpoints. |

## Phase 4B — Session security

| Check | Result |
| --- | --- |
| Database | Verified the dedicated Docker port and volume for `127.0.0.1:55433/solace_dev`. All four migrations were already applied and the schema diff was empty. |
| Static and build | `pnpm exec tsc --noEmit --incremental false`, `pnpm exec prisma validate` and `pnpm build` passed. The build used the guarded fixture URL and network access for Geist. |
| Session acceptance | The mocked HTTP suite accepted valid sessions, verified rotation with a fixed deadline, rejected expired, missing, malformed, legacy and tampered claims, and rejected missing users, mismatched versions and failed database reads. |
| Logout | The suite checked simultaneous logout, one atomic version increment, removal of the current cookie, rejection of a copied cookie, fresh login on the new version and a failed update that returned HTTP 503 and preserved the current cookie. |
| Request and credential boundaries | Tested CSRF and cross-origin rejection, forwarded-host rejection, same-origin redirect fallback, no-store headers, host-only cookies with HttpOnly and SameSite=Lax, Secure under HTTPS configuration and absence of credential values from login responses and logs. |
| Test commands | Ran `node --test tests/github-auth.test.cjs` against the built app with the guarded fixture. Repeated with `SOLACE_TEST_HTTPS=1` to check HTTPS origin and cookie behavior over a simulated local transport. |
| Live GitHub | PASSED. The developer confirmed manual browser login with the development GitHub App at `http://127.0.0.1:3412`. |

The NextAuth session route verifies the user and version on every session read. The NextAuth sign-out route requires its CSRF check before revocation. Phase 5 will use the server-side current-user helper to enforce team access. The existing treasury and repository routes do not gain team authorization in this phase.

The HTTP suite also passed on port 3412 and confirmed that the authorization request and code exchange both use `http://127.0.0.1:3412/api/auth/callback/github`. The database preflight matched the authenticated loopback PostgreSQL cluster to the Docker container.
