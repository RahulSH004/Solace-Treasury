# Authentication and authorization

The current [NextAuth handler](../treasury-manager/app/api/auth/[...nextauth]/route.ts) uses the GitHub provider with `read:user repo`, stores the access token in the JWT, and returns it in the browser-readable session. [Team onboarding](../treasury-manager/app/(app)/team/page.tsx) can copy it into the team record. A PAT can also be submitted through [TeamInfo](../treasury-manager/app/(app)/team/components/TeamInfo.tsx). The [repo picker API](../treasury-manager/app/api/github/repos/route.ts) uses the session token and reads one page of repositories.

Wallet connection controls workspace navigation. Most APIs use the supplied wallet or team ID without server-side ownership checks. Team token attachment checks for a GitHub session token but does not prove ownership of the target team's wallet. The on-chain signer checks are described in [blockchain](blockchain.md).

Server-side variables are `GITHUB_ID`, `GITHUB_SECRET`, and `NEXTAUTH_SECRET`. Verify the canonical auth origin and `NEXTAUTH_URL` for the chosen environment. The actual GitHub registration type and deployed callback settings are unknown. GitHub App signup and login is planned in [PLANS.md](../PLANS.md).
