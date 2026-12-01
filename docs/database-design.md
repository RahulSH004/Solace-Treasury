# Database design

Source of truth is [schema.prisma](../treasury-manager/prisma/schema.prisma). The [runtime client](../treasury-manager/app/lib/prisma.ts) uses Prisma's PostgreSQL adapter. Generated client code is tracked under `treasury-manager/app/generated/prisma`.

- **Team** has one unique admin wallet, repository owner/name, optional treasury PDA, optional GitHub access token, and many members and transactions.
- **Member** belongs to a team and is unique by team and GitHub login. It stores the wallet address, optional invite token, and a verification flag defaulting to false. The current wallet resolver does not require verification.
- **Transaction** belongs to a team and can reference a member. It stores wallet addresses, SOL and USD floats, optional reason and signature, and a status of `PENDING`, `APPROVED`, `CONFIRMED`, or `FAILED`. The member and team foreign keys are independent.

The [migrations](../treasury-manager/prisma/migrations/) create the core tables, add required `repoOwner` and indexes, then add `githubAccessToken`. The `repoOwner` migration has no backfill for populated tables. The direct transaction route can pass null for an omitted USD amount even though the schema requires it. No persistent user, provider account, wallet-link, or GitHub installation model is present. Applied migration state is unverified.
