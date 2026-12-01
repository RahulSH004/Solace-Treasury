# Verification baseline

Approved Phase 0 reference — `3be1f54`. Exact check commands are in [testing](testing.md).

| Check | Phase 0 result |
| --- | --- |
| TypeScript | Passed. |
| Prisma schema validation | Passed with a placeholder datasource. No migration was applied by the check. |
| ESLint | Failed with 39 errors and 11 warnings. |
| Production build and application runtime | Unverified. |
| Live database and deployment | Unverified, including applied migrations and deployed program state. |
| Anchor tests | Unrun because the checked-in configuration targets devnet and the suite sends transactions. |

## Phase 2 plan

1. Record the checkout, tool versions, and available local prerequisites. Rerun type-checking, schema validation, and lint. Record any change from the baseline without fixing lint as part of verification.
2. Run the production build with local settings and capture the result. If it builds, start it and smoke-check the landing page and wallet-disconnected navigation. Use disposable fixtures or mocked providers for DB and external-service checks.
3. Inspect local PostgreSQL configuration before connecting and keep the live environment out of the baseline. If an isolated schema must be provisioned using migrations, obtain explicit approval before applying them.
4. Compare the program ID in the source, IDL, and configuration. Verify build prerequisites. Keep the Anchor RPC suite unrun until a local-only provider, disposable signer, and explicit authorization for its signed transactions are in place.
5. Record command, target environment, exit status, diagnostics, and unverified coverage in [progress](progress.md).
