# Medicarebackend

TypeScript API for MedicFund payment requests and independent Stellar transaction verification.

## Local setup

```sh
npm install
cp .env.example .env
npm run dev
```

The service defaults to Stellar Testnet and listens on port 4000. Request records currently live in memory and disappear on restart. This is a development prototype, not a production service.

Provider identity and the underlying medical bill are not verified by this prototype. Payers must independently confirm the provider address before signing.

## Endpoints

- `GET /health`
- `GET /api/requests`
- `GET /api/requests/:id`
- `GET /api/requests/reference/:reference`
- `POST /api/requests`
- `POST /api/payments/verify`

Verification checks transaction success, the exact text memo reference, destination, asset and amount using Horizon. The frontend builds and signs a Testnet payment with the user's browser wallet; the API receives only the transaction hash and request ID. The API never receives a secret key.

## Privacy

Do not include patient names, diagnoses, records or private medical details in request descriptions. Replace in-memory storage with an access-controlled database and operational privacy review before shared use.

## License

MIT.
