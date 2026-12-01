---
name: feature-implementation
description: Plan and implement an approved incremental Solace feature across the affected web, database, agent, or wallet boundaries.
---

# Feature implementation

Read [AGENTS.md](../../../AGENTS.md) and the relevant plan in [PLANS.md](../../../PLANS.md). Trace the feature's normal entry points and existing callers before editing. Identify which current users, teams, or transaction records need compatibility and whether a boundary requires approval.

Implement the smallest approved end-to-end slice. Verify direct API access as well as the UI for guarded features. For writes spanning services or the chain, account for partial failure, retries, and existing records. Record consequential choices and verification in the linked [decision log](../../../docs/decisions.md) and [progress](../../../docs/progress.md).
