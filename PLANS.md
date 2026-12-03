# Development roadmap

| Phase | Scope | Status and exit condition |
| --- | --- | --- |
| 0 | Repository audit | Completed and approved against `3be1f54`. |
| 1 | Codex foundation | Completed and approved. |
| 2 | Local baseline verification | Complete. Static checks and production HTTP baseline reproduced. Phase 2.2 reused the isolated fixture on loopback port 55433, applied all three migrations, and verified the development runtime and database-backed APIs. |
| 3 | GitHub App authentication architecture | Approved. See the [GitHub App design](docs/decisions/github-app-auth.md). |
| 4 | Durable GitHub user identity and secure sessions | Verify account creation, repeat login, stable identity, and safe session handling. |
| 5 | Wallet ownership verification and team authorization | Verify existing-team claims and team-scoped access on the server. |
| 6 | GitHub App installation-backed repository access and legacy token retirement | Verify repository selection and installation removal, then retire OAuth/PAT repository credentials through an approved rollout. |
| 7 | Transaction reliability and chain reconciliation | Verify legal status transitions, receipt matching, recovery, and retry behavior. |
| 8 | AI agent security and reliability | Enforce team-scoped tools, input validation, rate limits, and idempotent proposal writes. |
| 9 | Production readiness | Verify deployment configuration, secret handling, operational checks, and the release procedure. |

**Release gate** — Complete and verify Phases 4, 5 and 6 locally before one combined release. Intermediate builds are local only.

See [Phase 2 results](docs/verification.md#phase-2-results) for the measured baseline and outstanding checks. Repository approval boundaries are in [AGENTS.md](AGENTS.md).
