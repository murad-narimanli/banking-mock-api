# API Contract

## Authentication

- `POST /auth/login` creates an OTP challenge.
- `POST /auth/otp/verify` returns access and refresh tokens.
- `POST /auth/refresh` simulates token refresh.

## Banking Data

- `GET /accounts` returns balances and IBAN metadata.
- `GET /cards` returns masked card data.
- `GET /transactions` supports `accountId`, `direction`, `page`, and `pageSize`.
- `POST /transfers` validates account, beneficiary, currency, and balance.
- `GET /beneficiaries` and `POST /beneficiaries` support beneficiary management.

## Governance

- `GET /permissions` returns role-based permissions.
- `GET /audit-log` returns immutable audit events.
- `GET /exports/transactions` returns export metadata for CSV, PDF, and XLSX.

