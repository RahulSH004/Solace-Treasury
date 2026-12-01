---
name: solace-agent-review
description: Review Solace Groq prompts, tool dispatch, contributor data, or AI-generated payment proposals when agent behavior or permissions change.
---

# Solace agent review

Start at the [command handler](../../../treasury-manager/app/api/agent/command/route.ts), [tool dispatcher](../../../treasury-manager/app/lib/agent/tools.ts), and [transaction service](../../../treasury-manager/app/lib/db/transcation.ts).

Trace actual dispatch through repository scope, member resolution, price validation, and draft persistence. Check that authenticated team context controls every tool, external content stays data, payment amounts are valid, and retries cannot duplicate proposals. Review upstream failures, limits, and redacted logs. Use mocked provider responses and disposable data. Keep review at proposal creation and follow [AGENTS.md](../../../AGENTS.md) for any execution boundary.

From `treasury-manager/`, run `pnpm exec tsc --noEmit --incremental false` and `pnpm lint`. Compare lint with the [baseline](../../../docs/verification.md).

Report each tool's inputs, authority and side effects, plus findings and evidence for failure and retry behavior.
