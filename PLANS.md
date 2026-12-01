# Development roadmap

| Phase | Scope | Status and exit condition |
| --- | --- | --- |
| 0 | Repository audit | Completed and approved against `3be1f54`. |
| 1 | Codex foundation | Current delivery. Repository guidance, skills, and baseline references are complete. |
| 2 | Local baseline verification | Record exact commands, build and runtime results, local database checks, and any remaining environment blockers. |
| 3 | GitHub App authentication architecture | Review the [proposed design](docs/decisions/github-app-auth.md) and resolve identity, session, permissions, and rollout choices. |
| 4 | Durable GitHub user identity and secure sessions | Verify account creation, repeat login, stable identity, and safe session handling. |
| 5 | Wallet ownership verification and team authorization | Verify existing-team claims and team-scoped access on the server. |
| 6 | GitHub App installation-backed repository access and legacy token retirement | Verify repository selection and installation removal, then retire OAuth/PAT repository credentials through an approved rollout. |
| 7 | Transaction reliability and chain reconciliation | Verify legal status transitions, receipt matching, recovery, and retry behavior. |
| 8 | AI agent security and reliability | Enforce team-scoped tools, input validation, rate limits, and idempotent proposal writes. |
| 9 | Production readiness | Verify deployment configuration, secret handling, operational checks, and the release procedure. |

**Release gate** — Complete both Phases 4 and 5 before releasing the new authenticated treasury experience. Phase 6 is a separate milestone.

The next execution plan is [Phase 2 baseline verification](docs/verification.md#phase-2-plan). Repository approval boundaries are in [AGENTS.md](AGENTS.md).
