# Design patterns

Five patterns are used in the running code. Each note says what problem it solves, where it lives, and the alternative that was turned down.

## Factory Method

Booking and cancelling must notify the patient without the appointment service knowing about email, SMS, or the in-app inbox. `NotificationFactory` (`server/modules/notifications/factory.ts`) stores `NotifierCreator` objects. `EmailNotifierCreator`, `SmsNotifierCreator`, and `InAppNotifierCreator` in `server/modules/notifications/creators.ts` each implement `createNotifier()`. The subscriber asks the factory for every registered channel.

Rejected alternative: a switch inside the subscriber that constructs `EmailNotifier` and `SmsNotifier` directly. Every new channel would edit that switch. Registration in `server/container.ts` is the only composition-root edit.

## Singleton

SQLite on Windows allows one writer at a time. Opening a connection per request locked the file during development. `DatabaseProvider.getInstance()` in `server/db/connection.ts` keeps a single connection on `globalThis`, including across Nuxt reloads. Tests call `openMemory()` or `resetForTests()` so they do not share that connection.

Rejected alternative: a new `better-sqlite3` connection inside every API route. That was simpler to read and failed as soon as two requests overlapped.

## Strategy

Invoice totals change with the patient: senior (20%, age 60+), insurance (15%), loyalty (10% at 100 points), or none. `DiscountPolicy` in `server/modules/billing/discount/strategies.ts` walks a list of `DiscountStrategy` objects. `InvoiceService` in `server/modules/billing/invoice.ts` calls `strategy.discountAmount()` and does not contain the percentages.

Rejected alternative: `if / else` on age, insurance, and points inside `createForAppointment`. That version was pushed as `feature/billing-hardcoded-discounts` and the pull request was closed. Adding a family discount would have meant editing the invoice math and risking the senior rule.

## Observer

Notifications and reports both react when a visit is booked or cancelled, and appointments should not import either module. `AppointmentEventBus` in `server/modules/appointments/event-bus.ts` has `subscribe` and `publish` for `appointment-created` and `appointment-cancelled`. `AppointmentNotificationSubscriber` and `ReportSubscriber` attach in `server/container.ts`. A throwing listener is recorded and does not stop the others.

Rejected alternative: calling the notification and report repositories from `AppointmentService.book()`. That couples scheduling to the inbox and makes a third listener another edit of the booking method. A real message broker was also too much for one SQLite file.

## Adapter

The fake bKash SDK speaks `makePayment({ wallet, amountTaka, merchantInvoice })` and returns `trxID` and `transactionStatus`. Billing speaks `charge({ amount, currency, reference })`. `BkashPaymentAdapter` in `server/modules/billing/payment/bkash-adapter.ts` implements `PaymentGateway` and hides the SDK. `PaymentGatewayRegistry` selects the gateway by name.

Rejected alternative: calling `BkashSdk.makePayment` from `InvoiceService.pay()`. The wallet and `trxID` fields would leak into invoices, and a second gateway would fork `pay()`.
