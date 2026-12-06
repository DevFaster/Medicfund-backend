# Contributing to MedicFund Backend

Thanks for helping improve the MedicFund API. Keep changes focused and document API behavior changes.

## Local setup

1. Install Node.js 20 or newer.
2. Run `npm install` in this repository.
3. Copy `.env.example` to `.env` and set the frontend origin. Configure Soroban values if changing registry reads.
4. Run `npm run dev` to start the API on port 4000.

## Before opening a pull request

- Run `npm run typecheck` and `npm run build` and report their results.
- Update `docs/api.md` when routes, schemas, status codes, or verification behavior change.
- Describe changes to Stellar network handling, assets, Horizon checks, Soroban authorization, CORS, storage, or data retention.
- Do not log secrets or full request payloads; redact identifiers that could expose user activity.

## Project boundaries

- Never accept patient names, diagnoses, medical records, or other sensitive health information.
- The current request store is in-memory and provider claims are unverified.
- Payment status must follow backend Horizon verification, not client-submitted claims.
- Registry reads do not write requests or receipts, and an admin receipt is not independent proof of payment.
