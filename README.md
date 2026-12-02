# ClinicFlow

Clinic appointment and billing system for RUET CSE 3206. Patients book visits, the front desk invoices them, and notifications and reports listen for appointment events.

[![CI](https://github.com/tanjid303/lab-6/actions/workflows/ci.yml/badge.svg)](https://github.com/tanjid303/lab-6/actions/workflows/ci.yml)

## Setup

```bash
npm install
npm run dev
```

Open http://127.0.0.1:3000. The first start creates `data/clinicflow.sqlite`, applies `server/db/schema.sql`, and seeds the demo users.

API docs: http://127.0.0.1:3000/api-docs

## Demo logins

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@clinicflow.local | Admin#123 |
| Doctor (cardiology) | doctor@clinicflow.local | Doctor#123 |
| Doctor (dermatology) | nadia@clinicflow.local | Doctor#123 |
| Receptionist | reception@clinicflow.local | Reception#123 |
| Patient, senior discount | patient@clinicflow.local | Patient#123 |
| Patient, loyalty discount | loyalty@clinicflow.local | Patient#123 |
| Patient, insurance discount | insured@clinicflow.local | Patient#123 |

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Nuxt dev server |
| `npm run build` | Production build |
| `npm start` | Run `.output/server/index.mjs` from the repo root |
| `npm run lint` | ESLint |
| `npm test` | Vitest unit and contract tests |
| `npm run test:coverage` | Coverage for `server/modules` |
| `npm run test:e2e` | Build is required first. Starts the server and runs three headless Chrome tests |

## Architecture

Nuxt 3 serves the Vue pages and the Nitro API. Business rules live in `server/modules/<module>`: auth, doctors, appointments, billing, notifications, reports. SQLite is opened once by `DatabaseProvider`. `server/container.ts` wires the five design patterns. See `docs/PATTERNS.md` and `docs/uml/class-diagram.mmd`.

## Tests

Unit tests mock the database, the bKash gateway, the email and SMS transports, and the clock. `tests/contract/openapi.test.ts` checks real handler JSON against `openapi.yaml`. Selenium covers sign-in, booking a visit, and opening an invoice.

## Branching

`feature/<module>-<short-name>`, `fix/<short-name>`, `docs/<short-name>`, `chore/<short-name>`, `test/<short-name>`.

Commits use Conventional Commits: `feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`, `ci:`.

## AI usage

Cursor was used to scaffold the Nuxt app, write the modules, tests, and docs, and to debug the build. The author has to be able to explain every module and pattern in the viva. Personal notes that only the author can fill in are marked `TODO(me)`.
