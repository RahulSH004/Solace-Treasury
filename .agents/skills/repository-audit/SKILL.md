---
name: repository-audit
description: Audit the Solace checkout when resuming work or assessing architecture, baseline behavior, and unfinished integrations.
---

# Repository audit

Read [project context](../../../PROJECT_CONTEXT.md) and inspect Git status and relevant commit history. Trace behavior from the Next.js page or route through DB services, agent tools, and Anchor only where applicable. Treat lockfiles, Prisma migrations, Anchor config, and runtime source as evidence. Check legacy README claims against those sources.

Report verified findings with paths and separate them from inferences, unverified deployment state, and proposed work. For environment and fixture discovery, report variable names and file paths only. Use [testing](../../../docs/testing.md) for read-only baseline checks.
