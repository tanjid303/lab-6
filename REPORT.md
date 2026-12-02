# ClinicFlow

## Title and abstract

ClinicFlow is a clinic appointment and billing system for the RUET CSE 3206 sessional. A receptionist or a patient books a doctor, the front desk raises an invoice with a discount strategy, and a fake bKash adapter records the payment. Notifications and reports listen for appointment events instead of being called from the booking method. The app is Nuxt 3 (Vue 3, TypeScript, Nitro) with SQLite, Vitest, Selenium, and GitHub Actions. The repository is https://github.com/tanjid303/lab-6.

## Requirements

Functional requirements, measurable non-functional targets, and 15 user stories with acceptance criteria are in [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md). In short: four roles, weekly doctor slots, book / reschedule / cancel, invoices, bKash payments, email / SMS / in-app notices, and daily plus revenue reports.

## Process model and justification

Scrum-lite, three iterations, one developer. Waterfall would have left Selenium and the billing rules until the end. Kanban was rejected because the lab needs time boxes. The sprint table is in [docs/PROCESS.md](docs/PROCESS.md).

## Prototype / mock-ups

Greyscale wireframes, not the finished UI:

- [docs/prototype/login.html](docs/prototype/login.html)
- [docs/prototype/book-appointment.html](docs/prototype/book-appointment.html)
- [docs/prototype/doctor-schedule.html](docs/prototype/doctor-schedule.html)
- [docs/prototype/invoice.html](docs/prototype/invoice.html)
- [docs/prototype/reports.html](docs/prototype/reports.html)

> TODO(me): Replace these with screenshots of the running app if the marker wants photos.

## Architecture and UML

Pages live under `pages/`. Nitro routes in `server/api/` call handlers in `server/http/handlers.ts`. Rules live in `server/modules/<module>`. `server/container.ts` wires them. `DatabaseProvider` opens one SQLite file. `server/db/schema.sql` is the schema init script, applied on startup, then `server/db/seed.ts` inserts the demo clinic.

```mermaid
classDiagram
    class DatabaseProvider {
      +getInstance() DatabaseProvider
      +openMemory() DatabaseProvider
    }
    class AppointmentService
    class AppointmentEventBus {
      +subscribe(event, handler)
      +publish(event, appointment)
    }
    class NotifierCreator {
      <<abstract>>
      +createNotifier() Notifier
    }
    class EmailNotifierCreator
    class SmsNotifierCreator
    class InAppNotifierCreator
    class NotificationFactory {
      +register(channel, creator)
      +create(channel) Notifier
    }
    class DiscountStrategy {
      <<interface>>
      +discountAmount(subtotal) int
    }
    class SeniorDiscount
    class InsuranceDiscount
    class LoyaltyDiscount
    class NoDiscount
    class DiscountPolicy
    class InvoiceService
    class PaymentGateway {
      <<interface>>
      +charge()
    }
    class BkashSdk
    class BkashPaymentAdapter
    class ReportSubscriber
    class AppointmentNotificationSubscriber
    NotifierCreator <|-- EmailNotifierCreator
    NotifierCreator <|-- SmsNotifierCreator
    NotifierCreator <|-- InAppNotifierCreator
    NotificationFactory o--> NotifierCreator
    DiscountStrategy <|.. SeniorDiscount
    DiscountStrategy <|.. InsuranceDiscount
    DiscountStrategy <|.. LoyaltyDiscount
    DiscountStrategy <|.. NoDiscount
    DiscountPolicy o--> DiscountStrategy
    InvoiceService --> DiscountPolicy
    InvoiceService --> PaymentGateway
    PaymentGateway <|.. BkashPaymentAdapter
    BkashPaymentAdapter --> BkashSdk
    AppointmentService --> AppointmentEventBus
    AppointmentEventBus <-- AppointmentNotificationSubscriber
    AppointmentEventBus <-- ReportSubscriber
    DatabaseProvider <.. AppointmentService
```

The same diagram is in [docs/uml/class-diagram.mmd](docs/uml/class-diagram.mmd).

## Design patterns

| Pattern | Problem | Where | Rejected alternative |
| --- | --- | --- | --- |
| Factory Method | Adding a notification channel should not edit the send loop | `server/modules/notifications/factory.ts`, `creators.ts` | A switch inside the subscriber that constructs each notifier |
| Singleton | One SQLite writer on Windows | `server/db/connection.ts` | A new connection in every route |
| Strategy | Discount rules change without editing invoice math | `server/modules/billing/discount/strategies.ts` | `if / else` in `createForAppointment` (pull request 6, closed) |
| Observer | Inbox and reports react to bookings without appointment code importing them | `server/modules/appointments/event-bus.ts` | Direct calls from `AppointmentService.book()` |
| Adapter | bKash's `makePayment` shape should not leak into invoices | `server/modules/billing/payment/bkash-adapter.ts` | Calling `BkashSdk` from `InvoiceService` |

Detail is in [docs/PATTERNS.md](docs/PATTERNS.md).

## Testing

Tests were written before the matching production file. Those commits are marked `(red)` and the implementation commits `(green)` for the database singleton, auth, doctors, appointments, notifications, billing, reports, and the OpenAPI check.

Mocks: `vi.fn` repositories and clock in the service tests, `vi.mock('better-sqlite3')` in the auth test, and `vi.mock` of the email and SMS transports in `server/modules/notifications/subscriber.test.ts`. The payment adapter test passes a fake SDK. A separate container test uses real in-memory SQLite so the wiring is not only mocked.

Coverage from `npm run test:coverage` on 2026-12-02, path `server/modules`:

| Statements | Branches | Functions | Lines |
| --- | --- | --- | --- |
| 97.53% | 95.43% | 96.68% | 97.53% |

Selenium (`tests/e2e/run.mjs`, headless Chrome) covers sign-in, booking Rahim Uddin, and opening an invoice. The first run never reached Chrome: the production server crashed because `fileURLToPath` built `file:///schema.sql`. After reading `server/db/schema.sql` from the working directory, all three tests passed. GitHub Actions (`.github/workflows/ci.yml`) runs lint, coverage, build, and Selenium, and uploads the coverage artifact.

> TODO(me): Paste the green Actions URL once the workflow on `main` has finished.

## Git / GitHub workflow

Branches: `feature/<module>-<name>`, `fix/<name>`, `docs/<name>`, `chore/<name>`, `test/<name>`. Commits use Conventional Commits. The remote is https://github.com/tanjid303/lab-6.

| PR | Branch | Result |
| --- | --- | --- |
| 1 | feature/db-singleton | Merged |
| 2 | feature/auth-users | Merged |
| 3 | feature/doctors-schedules | Merged |
| 4 | feature/appointments-lifecycle | Merged |
| 5 | feature/notifications-channels | Merged |
| 6 | feature/billing-hardcoded-discounts | Closed, not merged. Review asked for Strategy instead of if/else |
| 7 | feature/billing-discount-strategies | Merged. This is the revision of PR 6 |
| 8 | feature/reports-summaries | Merged |
| 9 | feature/clinic-pages | Merged |
| 10 | feature/openapi-swagger | Merged |
| 11 | test/selenium-clinic-flows | Merged |
| 12 | chore/github-actions | Merged |
| 13 | feature/billing-vat-note | Merged after a conflict with PR 14 |
| 14 | feature/billing-currency-label | Merged |

The conflict is written up in [docs/MERGE_CONFLICT.md](docs/MERGE_CONFLICT.md). Full graph, branches, and shortlog: [docs/git-evidence/](docs/git-evidence/).

```text
* 5f5a60f (HEAD -> main) fix: resolve the invoice footer conflict markers
*   75b842f (origin/main, origin/HEAD) Merge pull request #13 from tanjid303/feature/billing-vat-note
|\  
| *   ed96132 (origin/feature/billing-vat-note, feature/billing-vat-note) fix: keep both invoice notes after the merge conflict
| |\  
| |/  
|/|   
* |   1073d9e Merge pull request #14 from tanjid303/feature/billing-currency-label
|\ \  
| * | 3c7cc46 (origin/feature/billing-currency-label, feature/billing-currency-label) feat: label invoice amounts as Bangladeshi Taka
|/ /  
| * 572c8ca feat: note that VAT is included in the fee
|/  
*   45fbf10 Merge pull request #12 from tanjid303/chore/github-actions
|\  
| * f11ea8d (origin/chore/github-actions, chore/github-actions) ci: run lint, unit tests, build, and selenium
|/  
*   9a15933 Merge pull request #11 from tanjid303/test/selenium-clinic-flows
|\  
| * 7be9d92 (origin/test/selenium-clinic-flows, test/selenium-clinic-flows) test: add selenium login, booking, and invoice flows
|/  
*   640853a Merge pull request #10 from tanjid303/feature/openapi-swagger
|\  
| * 7bffc51 (origin/feature/openapi-swagger, feature/openapi-swagger) feat: publish the OpenAPI spec and Swagger UI (green)
| * 885681b test: validate handler JSON against OpenAPI (red)
|/  
*   e30c178 Merge pull request #9 from tanjid303/feature/clinic-pages
|\  
| * d4cef83 (origin/feature/clinic-pages, feature/clinic-pages) feat: add the clinic screens
| * 7b47938 feat: expose the clinic REST routes
| * 9fbc7cc feat: seed demo data and wire the service container
|/  
* 8f65219 docs: explain the five design patterns and the class diagram
*   6099391 Merge pull request #8 from tanjid303/feature/reports-summaries
|\  
| * b1143a4 (origin/feature/reports-summaries, feature/reports-summaries) feat: add reports and the appointment observer (green)
| * 9b215d3 test: cover daily and revenue reports (red)
|/  
*   64ef910 Merge pull request #7 from tanjid303/feature/billing-discount-strategies
|\  
| * e5476c0 (origin/feature/billing-discount-strategies, feature/billing-discount-strategies) feat: generate invoices through the discount policy (green)
| * d5cf6ab test: cover invoice totals and payments (red)
| * bd39f7d feat: adapt the bKash SDK behind PaymentGateway (green)
| * 19710d9 test: cover the bKash payment adapter (red)
| * 5835c4b feat: add pluggable discount strategies (green)
| * b1c353a test: cover discount strategies (red)
|/  
| * c1cd2c7 (origin/feature/billing-hardcoded-discounts, feature/billing-hardcoded-discounts) feat: compute discounts with inline conditionals
|/  
*   e17824f Merge pull request #5 from tanjid303/feature/notifications-channels
|\  
| * a873274 (origin/feature/notifications-channels, feature/notifications-channels) feat: subscribe notifications to appointment events (green)
| * 55aecf7 test: cover notification delivery with mocks (red)
| * 7778628 feat: add email, sms, and in-app notifiers (green)
| * 21ddc76 test: cover the notification factory (red)
|/  
*   0be654d Merge pull request #4 from tanjid303/feature/appointments-lifecycle
|\  
| * 7b978a4 (origin/feature/appointments-lifecycle, feature/appointments-lifecycle) feat: book, reschedule, and cancel appointments (green)
| * 99acee1 test: cover booking, reschedule, and cancel (red)
| * eec1625 feat: add appointment events and status rules (green)
| * 2c1ec7b test: cover the appointment event bus (red)
|/  
*   75e33a8 Merge pull request #3 from tanjid303/feature/doctors-schedules
|\  
| * 5248e82 (origin/feature/doctors-schedules, feature/doctors-schedules) feat: add doctor schedules and free slots (green)
| * 7e1502e test: cover doctor slot generation (red)
|/  
*   3c3c223 Merge pull request #2 from tanjid303/feature/auth-users
|\  
| * 6d934a5 (origin/feature/auth-users, feature/auth-users) feat: implement auth, sessions, and access checks (green)
| * 40aa145 test: cover login sessions and role checks (red)
| * 03bc9a1 feat: hash passwords with scrypt (green)
| * 0fc709b test: cover password hashing (red)
|/  
*   bdd8e3a Merge pull request #1 from tanjid303/feature/db-singleton
|\  
| * 9dedcb1 (origin/feature/db-singleton, feature/db-singleton) feat: add sqlite connection singleton (green)
| * 90588a1 test: cover database singleton lifecycle (red)
|/  
* ed22970 feat: add the sqlite schema init script
* 557dfb4 feat: add shared errors, clock helpers, and money math
* e86b991 docs: record engineering defaults
* ed63884 docs: add wireframes for the main screens
* 5e0dac9 docs: add requirements and user stories
* bbd38fa docs: justify the scrum-lite process model
* ada1c7a docs: describe setup, demo logins, and architecture
* d472ae9 chore: configure nuxt, vitest, and eslint
* 15be89c chore: add package manifest and npm scripts
* ae72bdc chore: add MIT license and ignore rules
```

## New tool

OpenAPI 3.1 (`openapi.yaml`) is the API contract. Swagger UI is at `/api-docs`. `tests/contract/openapi.test.ts` validates handler JSON with Ajv and checks that `server/http/routes.ts` matches the spec. Postman was the alternative: better for poking one request, worse as a file the unit tests can enforce. See [docs/NEW_TOOL.md](docs/NEW_TOOL.md).

> TODO(me): Fill in "My learning resources and honest evaluation" in that file.

## Challenges

1. The Nitro bundle broke schema loading (`file:///schema.sql` on Windows). Unit tests hid it because they start in the repo root.
2. An invoice test expected `paid` while the mock still returned the old row, because `pay()` reads the invoice again after `markPaid`.
3. `server/container.test.ts` imported `../db/connection` from the wrong directory.
4. The VAT and currency branches conflicted on `INVOICE_NOTE`. The first conflict commit still had markers. The next commit on `main` removed them and kept both sentences.

## Appendix A: Learning log

| Date | What I tried | What went wrong | What I learned | Resource used |
| --- | --- | --- | --- | --- |
| 2026-12-02 | Serve `schema.sql` from `import.meta.url` inside the Nitro build | `fileURLToPath` threw on `file:///schema.sql` and the server never listened | In the production bundle, read the schema from the process working directory | Nitro build log |
| 2026-12-02 | Unit-test `InvoiceService.pay` with `vi.fn` | The assertion saw `unpaid` because `findById` was not updated after `markPaid` | Mock the stored row, not only the return of the write | Vitest failure output |
| 2026-12-02 | Merge the currency note and the VAT note | Both branches edited `INVOICE_NOTE`. The first resolution commit still contained conflict markers | Search for `<<<<<<<` before pushing a merge | `git merge` output |
| 2026-12-02 | Run Selenium against `node .output/server/index.mjs` | The first run died in migrate, before Chrome started. The second run passed login, book, and invoice | Fix the server before tuning waits | Selenium log |

> TODO(me): Add rows for anything you tried on other days, and replace "Resource used" with the page you actually had open.

## Appendix B: AI-usage statement

AI tools (Cursor) were used to scaffold the Nuxt app, write the modules, tests, wireframes, and this report, and to debug the schema-path crash and the invoice mock. The author must be able to explain every module and every pattern in the viva without reading the chat. Personal judgments are marked `TODO(me)` and were not invented.

## Appendix C: Viva cheat-sheet

| Piece | Key file | Two lines |
| --- | --- | --- |
| Auth | `server/modules/auth/auth.service.ts` | Login checks a scrypt hash and stores a session. The same error is used for a bad email and a bad password. |
| Doctors | `server/modules/doctors/slots.ts` | A weekday template becomes `HH:mm` slots. Taken times are removed in `ScheduleService`. |
| Appointments | `server/modules/appointments/appointment.service.ts` | Book, reschedule, and cancel. Cancel and create publish on the event bus. |
| Billing | `server/modules/billing/invoice.ts` | The fee comes from the doctor. The discount comes from `DiscountPolicy`, not from an if-statement. |
| Notifications | `server/modules/notifications/factory.ts` | `createNotifier()` is the factory method. The subscriber loops `factory.channels()`. |
| Reports | `server/modules/reports/report.service.ts` | Daily counts visits. Revenue sums paid totals. The subscriber only records events. |
| Factory Method | `server/modules/notifications/creators.ts` | Each channel is a `NotifierCreator`. A new channel is a new subclass plus `register`. |
| Singleton | `server/db/connection.ts` | `getInstance()` reuses one connection on `globalThis`. Tests call `openMemory()` or `resetForTests()`. |
| Strategy | `server/modules/billing/discount/strategies.ts` | Senior, insurance, loyalty, then none. The first match wins. |
| Observer | `server/modules/appointments/event-bus.ts` | `publish` calls subscribers. One throwing listener is recorded and does not stop the next. |
| Adapter | `server/modules/billing/payment/bkash-adapter.ts` | `charge()` maps to `makePayment({ wallet, amountTaka, merchantInvoice })` and reads `trxID`. |
