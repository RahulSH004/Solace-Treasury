---
name: solace-auth-review
description: Review Solace GitHub OAuth or App login, NextAuth sessions, wallet ownership, and team authorization when designing or changing protected routes.
---

# Solace auth review

Read the [auth handler](../../../treasury-manager/app/api/auth/[...nextauth]/route.ts), [teams API](../../../treasury-manager/app/api/teams/route.ts), [repository picker](../../../treasury-manager/app/api/github/repos/route.ts), and the route under review.

Trace provider identity to the server session, wallet proof, resource team, and caller permission. Review callback state, nonce lifetime and consumption, account linking, session revocation, and token visibility. Check denial cases for missing session, wrong team, and mismatched or replayed wallet claims with disposable fixtures. The [GitHub App decision](../../../docs/decisions/github-app-auth.md) is proposed and [AGENTS.md](../../../AGENTS.md) governs authorization changes. Use development registrations for approved OAuth verification and keep credentials out of output.

From `treasury-manager/`, run `pnpm exec tsc --noEmit --incremental false` and use the relevant local checks in [testing](../../../docs/testing.md).

Report a route-by-route access matrix, findings with paths and severity, checks run, and remaining release-gate coverage.
