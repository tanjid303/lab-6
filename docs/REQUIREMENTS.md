# Requirements

## Functional requirements

1. Users sign in as admin, doctor, receptionist, or patient.
2. Doctors have a specialty, a fee, and a weekly slot template.
3. Patients and the front desk can book a free slot. A taken or off-schedule slot is rejected.
4. An appointment can be rescheduled or cancelled, and it moves through booked, confirmed, completed, and cancelled.
5. The front desk can generate an invoice. The discount comes from a swappable strategy.
6. The front desk can record a bKash payment through one payment interface.
7. Booking and cancelling create in-app, email, and SMS notifications.
8. Admin and reception can read a daily appointment report and a revenue summary.
9. The REST API is described by OpenAPI and rendered at `/api-docs`.

## Non-functional requirements

| Quality | Target | How it is checked |
| --- | --- | --- |
| Performance | Login against the seeded SQLite file completes in under 500 ms on the lab machine | Manual timing of `POST /api/auth/login` after seed |
| Security | Passwords are scrypt hashes. The session cookie is httpOnly. Failed login uses one message. Role checks return 403 | Auth unit tests and code inspection |
| Usability | Book, schedule, invoice, and report screens are reachable in three clicks from the dashboard. Every input has a label. Errors are visible text | Wireframes and Selenium |
| Maintainability | Line coverage on `server/modules` is at least 80%. A new discount, channel, or gateway is a new class registered from `server/container.ts` | `npm run test:coverage` and `docs/PATTERNS.md` |

## User stories

1. As a patient I can sign in so that I see my own dashboard.
   - Acceptance: `patient@clinicflow.local` / `Patient#123` shows "Welcome, Rahim Uddin". A wrong password shows "Invalid email or password".
2. As a receptionist I can sign in so that I can run the front desk.
   - Acceptance: `reception@clinicflow.local` / `Reception#123` lands on the dashboard with the Book link.
3. As a doctor I can sign in so that I see my clinic day.
   - Acceptance: `doctor@clinicflow.local` / `Doctor#123` can open Doctors and Appointments.
4. As an admin I can sign in so that I can read reports.
   - Acceptance: `admin@clinicflow.local` / `Admin#123` can open Reports. A patient who opens the report API gets 403.
5. As a receptionist I can read doctor schedules so that I know who is in clinic.
   - Acceptance: Farhan Ahmed is Cardiology, weekdays 09:00–12:00, 30-minute slots.
6. As a patient I can book a free slot for myself.
   - Acceptance: Monday 2026-12-07 09:00 can be booked. Booking another patient is 403.
7. As a receptionist I can book a slot for a chosen patient.
   - Acceptance: The book form lists patients and doctors. A successful book shows the confirmation panel.
8. As a receptionist I cannot double-book a slot.
   - Acceptance: The second booking of the same doctor and start time returns 409 and the message "That slot is not available".
9. As a patient I can cancel my own booked appointment.
   - Acceptance: Status becomes `cancelled`, the slot can be booked again, and an `appointment-cancelled` event is published.
10. As a receptionist I can reschedule a booked or confirmed visit.
    - Acceptance: `startsAt` changes to the new free slot. A completed visit cannot be rescheduled.
11. As a doctor I can confirm and then complete my own appointment.
    - Acceptance: booked → confirmed → completed. A patient cannot confirm.
12. As a receptionist I can generate an invoice with the right discount.
    - Acceptance: Rahim Uddin (born 1950) on a 1500 taka visit gets code `senior`, discount 300, total 1200. Sadia Islam gets `loyalty` and total 1350. Karim Hassan gets `insurance`.
13. As a receptionist I can take a bKash payment.
    - Acceptance: Pay marks the invoice `paid` and stores a transaction id from the gateway adapter. A declined charge leaves the invoice unpaid.
14. As a patient I am notified when a visit is booked or cancelled.
    - Acceptance: The inbox gains `in_app`, `email`, and `sms` rows. Email and SMS go through the mocked transports in unit tests.
15. As an admin I can read the daily list and the revenue summary.
    - Acceptance: The daily report counts active and cancelled visits for a date. Revenue sums discounts and collected taka for a date range.

Out of scope: public self-registration, real SMS or SMTP, and more than one clinic.
