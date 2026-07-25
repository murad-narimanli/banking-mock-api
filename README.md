# Banking Mock API

Mock backend API for the `banking-frontend` portfolio project.

## Goal

Provide realistic banking API contracts without exposing private company systems or customer data.

## Core Features

- Demo login and OTP verification
- Token refresh simulation
- Accounts, cards, and balances
- Transactions with filtering and pagination
- Transfers and validation errors
- Beneficiaries
- Audit log
- Role-based permission responses
- Export endpoints for PDF/Excel-ready data

## Tech Stack

- Node.js
- TypeScript
- Fastify
- Zod
- Docker

## Implemented API

```text
POST /auth/login
POST /auth/otp/verify
POST /auth/refresh
GET  /me
GET  /accounts
GET  /cards
GET  /transactions
POST /transfers
GET  /beneficiaries
POST /beneficiaries
GET  /permissions
GET  /audit-log
GET  /exports/transactions
```

## Repository Role

This repo should stay independent so the frontend can be deployed against a stable mock API.
