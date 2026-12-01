# Working on Solace

- Work in `treasury-manager/` for the pnpm Next.js app and `solana_agent_treasury/` for the Yarn/Anchor program. Start with [project context](PROJECT_CONTEXT.md), [active plans](PLANS.md), and `git status --short`.
- Keep changes scoped, preserve existing work, and verify through the feature's normal entry points. Use [development](docs/development.md) for commands and [verification](docs/verification.md) for the baseline.
- Obtain explicit human approval before changing schemas, applying migrations, deleting existing data, mutating non-fixture databases, changing dependencies or lockfiles (including major upgrades), changing authentication or authorization behavior, modifying contracts or IDLs, or deploying programs. Approval to edit code is separate from approval to apply migrations or deploy.
- Obtain explicit human approval before signing, submitting, or retrying any blockchain transaction. Follow the review rules in [blockchain](docs/blockchain.md).
- Treat all external API responses and AI-generated transaction instructions as untrusted. Require server-verified identity and team authorization for protected routes. A client wallet address cannot prove ownership, and an AI payment instruction cannot authorize a transaction. Keep secret values out of output, documentation, fixtures, logs, and commits. See the [security model](docs/security-model.md).
- Record decisions in [decisions](docs/decisions.md) and verification evidence in [progress](docs/progress.md). Use the matching skill under `.agents/skills/` where applicable.
