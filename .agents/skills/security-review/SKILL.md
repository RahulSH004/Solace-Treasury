---
name: security-review
description: Review Solace defensively for authorization gaps, credential exposure, unsafe agent input, or database and chain consistency risks.
---

# Security review

Trace the authenticated actor to the target team and operation. Compare the [auth baseline](../../../docs/authentication.md) with the team, member, agent, and transaction handlers. A submitted public key, a browser redirect, and a provider session each carry different evidence.

Check token exposure in session responses and logs, model-controlled tool scope, and whether transaction status follows a verified receipt. Document severity, the affected boundary, source evidence, and remediation. Use static analysis and disposable fixtures for verification.
