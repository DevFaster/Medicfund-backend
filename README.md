# Medicarebackend

TypeScript API for MedicFund payment requests and independent Stellar transaction verification.

## Local setup

```sh
npm install
Copy-Item .env.example .env
npm run dev
```

The service defaults to Stellar Testnet and listens on port 4000. Request records currently live in memory and disappear on restart. This is a development prototype, not a production service.

## Endpoints

- `GET /health`
- `GET /api/requests`
- `GET /api/requests/:id`
- `POST /api/requests`
- `POST /api/payments/verify`

Verification checks transaction success, the exact text memo reference, destination, asset and amount using Horizon. Payment submission and wallet signing remain client-side. The API never receives a secret key.

## Privacy

Do not include patient names, diagnoses, records or private medical details in request descriptions. Replace in-memory storage with an access-controlled database and operational privacy review before shared use.

## License

MIT.
