# API reference (initial prototype)

Base URL: `http://localhost:4000`

- `GET /health` — service status and configured network.
- `GET /api/requests` — list in-memory requests.
- `GET /api/requests/:id` — retrieve one request.
- `GET /api/requests/reference/:reference` — retrieve the limited public payment details for a shared request link.
- `POST /api/requests` — create a request from provider, category, amount, asset, issuer, destination and due date.
- `POST /api/payments/verify` — body: `{ "requestId": "<uuid>", "transactionHash": "<64 hex characters>" }`; verifies on Horizon and returns the updated request and receipt.

All request data is prototype data and will be lost when the API restarts. Do not send patient or clinical information.
