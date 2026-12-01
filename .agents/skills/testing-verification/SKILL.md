---
name: testing-verification
description: Choose and run task-specific Solace checks and report baseline failures, regressions, and unverified behavior.
---

# Testing verification

Use [testing](../../../docs/testing.md) as the command reference. Select checks for the layer changed. For web changes, use type checking and lint and compare results with the baseline. For DB changes, distinguish schema validation, generated-client compatibility, and migration results. For contract changes, inspect the configured provider before invoking Anchor tests.

Verify changed behavior through its usual entry points with disposable fixtures or mocked providers where appropriate. Report the command, working directory, result, and any skipped checks with reasons. Update [progress](../../../docs/progress.md) when verification changes the recorded baseline.
