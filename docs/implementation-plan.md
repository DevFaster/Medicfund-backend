# Backend implementation plan

## Service responsibilities

- Validate and store limited payment-request metadata.
- Return request state and receipt data to the web client.
- Verify Stellar Testnet transactions independently using Horizon.
- Match successful transaction, exact text reference, destination, asset issuer/code, and amount before setting paid status.
- Never custody funds or receive wallet secret keys.

## Delivery stages

1. **Foundation (implemented):** Express service, request validation, health endpoint, in-memory demo store, Testnet Horizon verification with memo, expiry, destination, asset, and amount checks.
2. **Persistence:** database schema, migrations, request ownership/access controls, audit trail, and retention policy.
3. **Operational hardening:** rate limiting, idempotency, structured redacted logs, monitoring, API docs, and deployment config.
4. **Contract read integration (implemented):** perform unsigned Soroban simulations for `get_request` and `get_receipt` and expose the result to the web client. Contract writes remain unimplemented until provider/admin/payer signing and the verifier trust model are addressed.

## Limitations

The current store is in memory and is not safe for shared production use. Provider verification is not implemented. The verifier assumes payment memo type is text and the exact reference is included.

## Registry configuration

Set `STELLAR_SOROBAN_RPC_URL`, `MEDICFUND_REGISTRY_CONTRACT_ID`, and `STELLAR_REGISTRY_SOURCE_ADDRESS` to enable `GET /api/registry/requests/:reference`. The source address is a public funded Testnet account used to simulate read-only calls; no secret is required. When these settings are absent, the endpoint reports `configured: false`.
