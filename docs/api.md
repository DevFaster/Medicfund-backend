# MedicFund API Reference

Local base URL: `http://localhost:4000`. All request and response bodies use JSON. Request records are held in memory and disappear when the API process restarts.

## Health

### `GET /health`

Returns service readiness and the configured network name.

```json
{ "ok": true, "service": "medicfund-backend", "network": "testnet" }
```

## Requests

### `GET /api/requests`

Returns `{ "requests": [...] }` with the current in-memory request list.

### `GET /api/requests/:id`

Returns `{ "request": {...} }`, or HTTP 404 when no matching request ID exists.

### `GET /api/requests/reference/:reference`

Returns `{ "request": {...} }` for a shareable reference, or HTTP 404 when unknown.

### `POST /api/requests`

Creates an in-memory request. Required JSON fields:

```json
{
  "providerName": "Community Clinic",
  "category": "Essential medicines",
  "description": "Non-identifying payment context",
  "amount": "42.00",
  "assetCode": "USDC",
  "assetIssuer": "G...",
  "destination": "G...",
  "dueAt": "2026-12-31"
}
```

`category` must be one of `Essential medicines`, `Diagnostic testing`, `Maternal care`, `Clinic visit`, or `Medical supplies`. Amounts must have two decimal places. `assetCode` is `USDC` or `XLM`; USDC requires a Stellar issuer address and XLM requires an empty issuer. `dueAt` uses `YYYY-MM-DD`. The API generates `id`, `reference`, `status`, and `createdAt`, and responds HTTP 201 with `{ "request": {...} }`. Invalid input returns HTTP 400.

The API validates address shape only. It does not verify the provider's identity, wallet ownership, clinic, or bill.

## Payment verification

### `POST /api/payments/verify`

Body:

```json
{ "requestId": "<uuid>", "transactionHash": "<64 hexadecimal characters>" }
```

The backend queries Stellar Horizon and checks transaction success, due date, exact text memo reference, destination, asset, and amount. On success it marks the request paid and responds with:

```json
{
  "request": { "id": "...", "status": "paid", "transactionHash": "..." },
  "receipt": { "hash": "...", "ledger": 123, "network": "testnet", "verifiedAt": "..." }
}
```

Unknown requests return 404; a different payment for an already-paid request returns 409; a transaction that fails validation returns 422. This endpoint verifies a direct Stellar payment; it does not write a Soroban receipt.

## Soroban registry read

### `GET /api/registry/requests/:reference`

Performs read-only Soroban RPC simulations for `get_request` and `get_receipt` using the configured registry contract.

When configured, the response includes `configured: true`, `contractId`, `network`, and decoded `request` and `receipt` values (either may be `null`). When the registry contract ID or source address is not configured, the endpoint returns `configured: false` and null records. RPC or simulation failures return HTTP 502.

This endpoint does not create requests or record receipts. Those operations require wallet authorization and are not implemented by the current app flow.

## Data and privacy

This prototype is not a health-record API. Never send patient names, diagnoses, medical records, insurance details, secret keys, or seed phrases. All accepted request fields are public to anyone who can access the service; assume no confidentiality or retention guarantee.
