---
name: blockchain-safety
description: Review Solace PDA derivation, wallet signing, treasury transfers, and Anchor verification when a task touches the chain.
---

# Blockchain safety

Read [AGENTS.md](../../../AGENTS.md) and [blockchain](../../../docs/blockchain.md). Trace the browser component, IDL, program ID, PDA seeds, and Anchor signer constraints together. Compare displayed amounts with exact lamports and review program-tracked balance and rent separately.

Check the connection and signer before running any suite that uses RPC. For a send or retry, apply the approval and receipt-reconciliation workflow in the blockchain guide. Treat a database status and an RPC timeout as incomplete evidence of chain outcome.
