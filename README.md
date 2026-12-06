# MedicFund API

This repository contains the standalone TypeScript and Express API for MedicFund, a Stellar Testnet healthcare payment prototype. It manages payment-request metadata, independently verifies submitted Stellar transaction hashes using Horizon, and provides read-only access to the deployed Soroban registry.

> **Status: Testnet prototype.** This API is not a production payment service or healthcare record system. Provider identity and medical bills are not verified. Do not submit patient information or real payment credentials.

## Live deployment

- **Web app:** [medicfund.vercel.app](https://medicfund.vercel.app)
- **Backend API:** [medicfund-backend.onrender.com](https://medicfund-backend.onrender.com)
- **Health endpoint:** [GET /health](https://medicfund-backend.onrender.com/health)
- **Soroban registry:** [View the MedicFund contract on Stellar Testnet](https://stellar.expert/explorer/testnet/contract/CCJFO5SBPLF56YKFDWWVWCQVW4TP5TV7KBTCEEDJ3CBTTOWSZVTTSZGF)

The API is a Testnet prototype and currently stores requests in memory. Its contract integration is read-only.

## Responsibilities

- Validate and create payment requests with opaque references.
- Serve request lists and request lookup by ID or reference.
- Confirm a submitted Testnet transaction succeeded and matches the reference memo, destination, asset, and amount.
- Mark a request paid after successful Horizon verification.
- Read `get_request` and `get_receipt` from the deployed Soroban registry using unsigned RPC simulations.
- Apply basic Express security headers, CORS origin restriction, request body limits, and input validation.

The API has its own `package.json`, TypeScript configuration, and dependencies. It does not use a shared/root JavaScript package manifest. The frontend and contract live in their own repositories ([`Medicfund-frontend`](https://github.com/DevFaster/Medicfund-frontend) and [`Medicfund-contract`](https://github.com/DevFaster/Medicfund-contract)).

## Architecture and trust boundaries

```text
Browser app -- request metadata / verify hash --> MedicFund API
     |                                               |
     +-- wallet-signed payment --> Stellar Testnet   +-- Horizon transaction verification
                                                     +-- Soroban RPC read-only registry calls
```
The backend does not sign payments and does not receive a wallet secret. It currently stores request data in process memory, so data disappears after a restart. The registry integration is read-only: request creation and receipt recording do not write to the contract. A registry receipt, if later added, would be an admin attestation under the deployed contract design, not independent proof of settlement.

## Requirements

- Node.js 20 or newer and npm.
- A reachable Stellar Testnet Horizon endpoint.
- A reachable Stellar Testnet Soroban RPC endpoint for registry reads.
- A funded public Testnet account address as the unsigned simulation source for registry reads. No private key is needed for these reads.

## Run locally

```sh
npm install
cp .env.example .env
npm run dev
```

The service listens on port `4000` by default. Configure the local `.env`:

```dotenv
PORT=4000
STELLAR_NETWORK=testnet
STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org
STELLAR_SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
MEDICFUND_REGISTRY_CONTRACT_ID=CCJFO5SBPLF56YKFDWWVWCQVW4TP5TV7KBTCEEDJ3CBTTOWSZVTTSZGF
STELLAR_REGISTRY_SOURCE_ADDRESS=G...your-funded-testnet-public-address
FRONTEND_ORIGIN=http://localhost:5173
```

`STELLAR_REGISTRY_SOURCE_ADDRESS` is a public account address used to build a simulation transaction. It is not a secret. Never put a secret seed in backend configuration for the read-only registry path. `.env` is ignored by Git; commit only `.env.example` with placeholders.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Run the API with automatic reload. |
| `npm run typecheck` | Type-check the API. |
| `npm run build` | Compile TypeScript into `dist/`. |
| `npm start` | Run the compiled API. |

There is no automated API test runner configured yet. `npm run typecheck` and `npm run build` are the available local validation steps.

## HTTP API

All request and payment endpoints use JSON. See [API reference](docs/api.md) for payload schemas and examples.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Service/network health. |
| `GET` | `/api/requests` | List in-memory requests. |
| `GET` | `/api/requests/:id` | Get a request by ID. |
| `GET` | `/api/requests/reference/:reference` | Get a request by reference. |
| `POST` | `/api/requests` | Validate and create an in-memory request. |
| `POST` | `/api/payments/verify` | Verify a Testnet transaction hash and update request status. |
| `GET` | `/api/registry/requests/:reference` | Read the Soroban registry request and receipt. |

## Privacy and security

- Store only payment metadata required for the demonstration. Never accept patient names, diagnoses, medical documents, or other sensitive health data.
- Do not log request descriptions, wallet secrets, authorization headers, or full payment payloads.
- Treat user-provided provider names and wallet addresses as unverified claims.
- Payment status is set only after Horizon confirms the submitted transaction fields.
- Do not deploy this prototype with public cross-origin access, in-memory persistence, or unreviewed data retention assumptions.
- Report vulnerabilities privately using [SECURITY.md](SECURITY.md).

## Project documents

- [API reference](docs/api.md)
- [Backend implementation plan](docs/implementation-plan.md)
- [Frontend application](https://github.com/DevFaster/Medicfund-frontend)
- [Soroban contract and Testnet deployment](https://github.com/DevFaster/Medicfund-contract)
- [Contribution guide](CONTRIBUTING.md)

## License

MIT. See [LICENSE](LICENSE).
