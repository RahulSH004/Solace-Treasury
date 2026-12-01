---
name: solace-prisma-change
description: Review or verify an approved Solace Prisma schema, migration, generated-client, or database write change.
---

# Solace prisma change

Inspect [schema](../../../treasury-manager/prisma/schema.prisma), [migrations](../../../treasury-manager/prisma/migrations/), [generated client](../../../treasury-manager/app/generated/prisma/), and [database helpers](../../../treasury-manager/app/lib/db/).

Check new and legacy rows, relation ownership, nullability, uniqueness, retry behavior, backfills, and compatibility with the committed generated client. Review the required `repoOwner` migration when assessing populated databases. Follow [AGENTS.md](../../../AGENTS.md) for schema changes, migration execution, and data deletion. Use a disposable local database for approved data checks and keep connection values private.

From `treasury-manager/`, use the placeholder-datasource `pnpm exec prisma validate` command in [testing](../../../docs/testing.md) and run `pnpm exec tsc --noEmit --incremental false`. Distinguish schema validation from a migration run.

Report affected models and callers, compatibility and rollout risks, generated-client impact, actual verification, and outstanding approvals.
