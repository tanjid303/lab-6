# Process model

ClinicFlow was built with a short Agile loop: Scrum-lite, three iterations, one developer.

## Why this model

The sessional needs a working product, tests, and a written trail, and the design was expected to move. Discount rules, notification channels, and the payment gateway were all "add a class later" requirements. A waterfall plan would have left Selenium, the OpenAPI contract, and the billing rules until the last week. Scrum-lite keeps a usable slice at the end of each iteration and lets the tests land with the code.

Kanban was the other option. It was set aside because the lab needs time-boxed evidence of iterations, not a continuous stream of tickets.

## Roles

One person plays developer and Scrum master. The product backlog is `docs/REQUIREMENTS.md`. There is no separate QA department: Vitest, the OpenAPI check, and Selenium are the definition of done.

## Sprint plan

| Sprint | Goal | Done when |
| --- | --- | --- |
| 1. Foundation | Requirements, wireframes, SQLite, auth, doctor schedules | A demo user can sign in and see a weekly schedule |
| 2. Scheduling | Appointments, the event bus, notifications, daily and revenue reports | Booking and cancelling publish events that the inbox and reports consume |
| 3. Money and release | Discount strategies, bKash adapter, Swagger, Selenium, GitHub Actions | `npm run lint`, unit tests, build, and `npm run test:e2e` pass |

Each module was developed on its own `feature/` branch and merged only when its unit tests passed. The hardcoded-discount branch was reviewed and closed instead of merged. That rejection is part of sprint 3, not a failed sprint.
