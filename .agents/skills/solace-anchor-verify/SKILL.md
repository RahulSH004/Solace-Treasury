---
name: solace-anchor-verify
description: Verify Solace Anchor configuration, PDA derivation, signer authority, and wallet-driven transfer behavior when reviewing chain changes.
---

# Solace anchor verify

Compare [Anchor.toml](../../../solana_agent_treasury/Anchor.toml), [Rust instructions](../../../solana_agent_treasury/programs/solana_agent_treasury/src/lib.rs), [web IDL](../../../treasury-manager/app/lib/idl.json), and [treasury clients](../../../docs/blockchain.md). Check seed order, byte limits, program address, stored admin signer, exact lamports, rent reserve, and the gap between RPC and DB status.

From `solana_agent_treasury/`, `anchor build` checks the build and `anchor test` runs signed RPC cases. Before the latter, confirm an isolated local-only provider and disposable signer, and obtain explicit approval for signed transactions. The checked-in provider targets devnet. Apply [AGENTS.md](../../../AGENTS.md) to contract/IDL changes and deployments.

Report checked program addresses and target cluster, instruction and client consistency, commands and outcomes, and unverified chain behavior.
