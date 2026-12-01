# GitHub App signup and login

**Status** — Proposed for Phase 3 review. This document does not authorize implementation.

## Current implementation

The [existing GitHub OAuth integration](../authentication.md) supports repository connectivity through NextAuth v4. The database has wallet-keyed teams and manual contributor mappings. The current app has no durable Solace account or wallet challenge flow.

## Proposed design

- Reuse NextAuth v4 for the callback and session integration where the GitHub App flow fits. Validate callback origins, state, PKCE, and cancellation with a development registration. Use the immutable GitHub account ID for a unique provider identity and persist a durable Solace user. Keep login and email as profile data.
- Resolve secure sessions on the server. Return only application identity and necessary display data to the client. If a provider credential is needed after login, keep it in server-only storage with access controls and a defined expiration and revocation policy. Establish session lifetime and revocation rules in the design review.
- For existing team claims, require the signed wallet challenge to match the stored admin public key. Bind the challenge to the signed-in user, intended team and operation, origin, expiration, and one-time nonce. Verify the signature and consume the challenge atomically with the claim.
- Load the resource server-side and authorize reads, writes, agent use, and admin actions against its team. Preserve existing Team, Member, Transaction, admin wallet, and PDA associations. Design a rollout for unclaimed teams. Existing GitHub handles can help identify contributors in the UI but cannot establish a claim.
- Keep installation-backed repository access in Phase 6. Store verified installation and repository identifiers, issue short-lived installation tokens server-side, and handle removal before retiring legacy tokens. Request only the permissions each shipped action needs. Start with identity for login and add repository read permissions for the required endpoints in Phase 6. Evaluate email read access only if a reviewed flow requires it.

[NextAuth v4 GitHub provider](https://next-auth.js.org/providers/github) · [GitHub App user authorization](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app) · [Installation tokens](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-an-installation-access-token-for-a-github-app)

## Open questions

- Who owns the development and production registrations, and which callback origins will they use?
- Which account and session persistence model, session lifetime, and recovery policy should Solace use?
- How should duplicate claims, unavailable admin wallets, unclaimed teams, and contributor roles be handled?
- Which GitHub API endpoints and corresponding read permissions are required when Phase 6 replaces current repository access?

## Acceptance criteria

- First login creates one durable account. Repeat login and GitHub login renames resolve to that account. Canceled, invalid, or replayed callbacks do not grant access.
- Session responses and logs contain no provider credentials. An invalid, expired, or revoked session cannot access protected resources.
- A wallet challenge can claim only its intended team for its intended user, once. Mismatched, expired, and replayed challenges fail. Wallet switching does not grant access to a different team.
- Direct API requests from an unauthenticated caller or from another team are denied. Existing team, member, transaction, and PDA associations survive onboarding.
- Phase 4 and Phase 5 acceptance checks pass together before release. Phase 6 separately verifies installation permissions, repository removal, and legacy credential retirement.

[Roadmap](../../PLANS.md) · [Security model](../security-model.md)
