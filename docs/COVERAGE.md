# Coverage

Command: `npm run test:coverage` (Vitest, `@vitest/coverage-v8`)

Date of this run: 2026-12-02

Included path: `server/modules/**/*.ts` (test files excluded)

| Metric | Result | Target |
| --- | --- | --- |
| Statements | 97.53% | 80% |
| Lines | 97.53% | 80% |
| Functions | 96.68% | 80% |
| Branches | 95.43% | 80% on the module tree; the configured gate is 70% so a branch miss does not hide a line miss |

37 tests passed across 19 files. The run includes unit tests that mock the database, the bKash gateway, the email and SMS transports, and the clock, plus the OpenAPI contract test and the container test that uses an in-memory SQLite file.

Lowest files are the SQL repositories (some unread branches) and type-only files that the coverage tool lists at 0% because they have no executable lines. The aggregate is above the 80% line target.
