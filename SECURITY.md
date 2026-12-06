# Security Policy

MedicFund API is a Testnet prototype. It is not designed for production funds, personal health information, or regulated health data.

## Reporting a vulnerability

Please do not publish exploitable vulnerabilities in a public issue. Use GitHub's private vulnerability reporting for this repository if enabled. Otherwise, contact the repository maintainer privately through GitHub and include reproduction steps, affected versions, and impact. Never include patient data, wallet secrets, or real credentials in a report.

## Supported versions

Only the current `main` branch is considered for security fixes while this project remains a prototype.

## Security boundaries

- Request records are in-memory and are not suitable for sensitive or persistent data.
- The service does not need wallet private keys to verify payments or perform registry reads.
- Keep CORS restricted to the deployed frontend origin and use HTTPS outside local development.
- Do not log health information, secrets, or full request payloads.
- Treat provider identity and payment purpose as unverified.
