# Progress

## How updates will be recorded

For each task, write in simple terms what changed, why it changed, which tests or checks were run, and whether they passed. Explain what each test checks. Clearly say when something was not tested or still needs work.

## 2026-12-02 — Clearer progress updates

- **What changed:** Added the plain-language reporting format above so future work and test results are easier to understand.
- **Checks performed:** Read the project context, active plan, and existing progress notes. Checked Git status to identify existing unfinished changes and preserve them.
- **Result:** Updated only this progress document for this task. Existing entries were kept.
- **Formatting check:** `git diff --check -- docs/progress.md` passed; it found no whitespace errors.
- **Not tested:** No application tests were run because this task only changes documentation. Earlier test results below were not rerun during this update.

## Phase 0 — completed and approved

The repository audit used commit `3be1f54`. The measured results and unverified environments are recorded in [verification](verification.md).

## Phase 1 — foundation delivered

Repository guidance, development and security references, and four targeted Solace skills were prepared. The [GitHub App decision](decisions/github-app-auth.md) is a proposal. Phase 1 was documentation-only.

## Phase 2 — verification recorded

Static results match Phase 0, and the production build passed with Google Fonts access and local placeholders. The production server passed local HTTP smoke checks. Chain configuration was checked statically and the signed suite was left unrun. The isolated database and development runtime were verified separately in Phase 2.2. [Phase 2 evidence](verification.md#phase-2-results)

Phase 3 design review can proceed with those limits recorded. GitHub App design and implementation work did not start during Phase 2.

## Phase 2.1 — database environment recovered

On 2026-12-01, read-only WSL checks confirmed Docker Desktop and Compose access, the running `treasury-pg` PostgreSQL 16 container, its persistent Compose volume, and readiness on local port 5433. The volume’s data and migration history remain unverified. The maintainer identified the existing non-loopback `DATABASE_URL` as Neon production. Environment-loader checks showed that both Next.js and Prisma can inherit that URL from the existing `.env` and that an explicit process URL takes precedence by default. Placeholder Prisma validation and TypeScript checks passed.

The existing environment and Docker resources were preserved. [Phase 2.1 verification](verification.md#phase-21--database-environment-recovery) records the target checks, commands for a fresh loopback fixture, and the required `Team.repoOwner` compatibility review for populated databases. Database-backed coverage is pending fixture initialization and explicit migration approval. Neon connectivity, existing-volume schema and migration state, and GitHub authentication remain untested in this phase.

## Phase 2.2 — complete

On 2026-12-01, Docker Desktop created the dedicated volume and container record but could not start `solace-phase21-pg`. Windows excludes TCP ports `55412–55511`, which includes the approved loopback port `55433`. The container never started and the created resources were preserved. The local override was never written. The existing `treasury-pg`, its volume, and the Neon environment were left as found.

On 2026-12-02, the original fixture was running on 55433. Authenticated loopback access matched the container's PostgreSQL 16 cluster and confirmed an empty public schema and exclusive use of the dedicated volume. Phase 2.2 reused the container, verified the private override with Next.js and Prisma, applied the three approved migrations, and found no schema drift. Development HTTP checks passed, including database-backed creation and reads for a synthetic team, member, and unsigned pending proposal. The fixture is available on 55433. Port 15432 remains a fallback. Phase 3 has not started. [Phase 2.2 results](verification.md#2026-12-02-resumption)

## Phase 4A — Persistent GitHub user identity

Completed locally on 2026-12-02.

### What changed

- Added a User table so Solace remembers each person by their permanent GitHub account number. Changing a GitHub username keeps the same Solace account.
- Set up GitHub App login through the existing NextAuth system. Login works when GitHub hides the person's email address.
- Moved the shared login settings out of the API route. This fixed the TypeScript error that blocked checking the project.
- Removed GitHub access tokens from the information the browser receives about the signed-in user. The server uses the token to retrieve GitHub identity and then discards it.
- Added the Solace user ID, session version and an eight-hour deadline to the encrypted login cookie. Phase 4B will enforce that deadline and check whether a session has been revoked.
- Removed automatic saving of login tokens to teams and disabled the PAT entry form. The local app now explains that repository setup becomes available with Phase 6.

### Tests performed and results

These results come from the Phase 4A implementation run. This documentation update records those results.

- **Correct database — passed.** Checked that the database was the approved local Docker PostgreSQL database on port 55433. Checked its identity, existing migrations and whether its tables matched the expected schema.
- **New User table — passed.** Applied the approved migration locally. All four migrations completed, and the database structure matched the Prisma schema.
- **Existing treasury data — passed.** Compared the complete stored rows before and after the migration. The existing team, member and transaction were preserved.
- **New and returning users — passed.** Tested first login, repeated login and two first-login requests arriving together. The same GitHub account received one Solace account.
- **Username changes — passed.** Renaming a GitHub account kept its Solace identity. A different GitHub account using the old username received its own identity.
- **Hidden or missing email — passed.** Login succeeded without an email address.
- **Rejected login attempts — passed.** Tested canceled consent, an incorrect OAuth state value, missing or incorrect PKCE proof and an incomplete GitHub profile. These attempts received no valid application session.
- **Database error — passed.** Simulated a database failure while saving a user. The failed attempt received no valid application session.
- **Credential safety — passed.** Checked the browser's session response, decoded test login cookie and application logs. GitHub access tokens, refresh tokens and client secrets were absent. Also checked that callers could not add their own authorization scope and that the old token attachment endpoints were disabled.
- **TypeScript — passed.** The initial check reproduced the route-export error. Checks passed after the fix and again after implementation.
- **Application build — passed.** The first attempt could not download the existing Geist font inside the sandbox. The build passed when font download access was available.
- **Automated login suite — passed.** Used simulated GitHub responses with the real local database and the built Next.js server. The final command was `node --test tests/github-auth.test.cjs`. Successful runs retained synthetic test users in the local fixture.

### What still needs verification

The Phase 4A automated tests used a simulated GitHub server. The developer later confirmed real GitHub login during Phase 4B.

Phase 4B will enforce session expiration, check session versions and implement logout across all devices. Phase 5 will verify wallet ownership and team access. Phase 6 will add GitHub App installations, repository selection and contributor access. The upgraded application is scheduled for one combined release after all three phases pass verification.

The detailed commands and results are in the [verification record](verification.md#phase-4a--github-app-identity).

## Phase 4B — Session security

- Solace now checks the original eight-hour login deadline every time it accepts a session. Opening the app or refreshing the cookie does not restart the clock. It also checks that the user still exists and that the cookie's session version matches PostgreSQL.
- Signing out invalidates cookies already issued to the same account on other devices. Two requests using the same session version can advance it only once. If the database update fails, the browser keeps its cookie and receives an error so the user can retry.
- The authentication routes use NextAuth's request forgery protection, send responses that must not be cached and keep redirects on the configured Solace origin. Browsers cannot read the session cookie through JavaScript. The cookie is marked Secure when the configured origin uses HTTPS.
- The automated tests ran the built app against local PostgreSQL and simulated GitHub. They checked accepted and rejected sessions, cookie refresh and expiration, sign-out across devices, simultaneous sign-outs, database failures, unsafe request origins and redirects, cookie settings and credential redaction. Both HTTP and HTTPS origin settings passed. TypeScript, Prisma validation and the production build passed.
- **Manual GitHub login — passed.** The developer confirmed that browser sign-in with the development GitHub App worked at `http://127.0.0.1:3412`. [Manual check steps](development.md#manual-github-app-login-for-phase-4b)
- Phase 5A can use the server-side current-user helper to identify the user who starts a wallet challenge. Team and wallet permissions are still scheduled for Phase 5. [Phase 4B verification](verification.md#phase-4b--session-security)
