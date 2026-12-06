# Backend implementation plan

## Service responsibilities

- Validate and store limited payment-request metadata.
- Return request state and receipt data to the web client.
- Verify Stellar Testnet transactions independently using Horizon.
- Match successful transaction, exact text reference, destination, asset issuer/code, and amount before setting paid status.
- Never custody funds or receive wallet secret keys.

## Delivery stages

1. **Foundation (current):** Express service, request validation, health endpoint, in-memory demo store, Testnet Horizon verification with memo, expiry, destination, asset, and amount checks.
2. **Persistence:** database schema, migrations, request ownership/access controls, audit trail, and retention policy.
3. **Operational hardening:** rate limiting, idempotency, structured redacted logs, monitoring, API docs, and deployment config.
4. **Contract integration:** use Soroban registry after verifier authorization and contract security model are finalized.

## Limitations

The current store is in memory and is not safe for shared production use. Provider verification is not implemented. The verifier assumes payment memo type is text and the exact reference is included.
