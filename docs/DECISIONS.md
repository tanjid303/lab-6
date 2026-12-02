# Decisions

Defaults chosen while building ClinicFlow. Each one is intentional.

| Topic | Choice | Why |
| --- | --- | --- |
| GitHub remote | https://github.com/tanjid303/lab-6 | The course repo that was supplied. A new `clinicflow` repo was not created. |
| UI rendering | Nuxt SPA (`ssr: false`) | Session cookies stay in the browser, which makes Selenium less flaky than SSR cookie forwarding. |
| Money | Whole taka (integers) | Avoids floating-point invoice bugs. Senior is 20%, insurance 15%, loyalty 10%. |
| Discount priority | senior, then insurance, then loyalty, then none | One rule wins. A patient who qualifies for more than one gets the earlier strategy. |
| Senior rule | Age 60 or older | Computed from date of birth and the injected clock. |
| Loyalty rule | 100 points or more, 10% off | Seed patient Sadia Islam has 150 points. |
| Passwords | scrypt, N=8192 | Node's built-in crypto. Cost is a lab setting, not an OWASP production setting. |
| Sessions | httpOnly cookie `cf_session` plus the token in the login JSON | The browser uses the cookie. Swagger UI can send the bearer token. |
| Notifications | In-app rows plus logging email and SMS transports | No real SMTP or SMS gateway. A new channel is a new class registered on the factory. |
| Payments | In-process fake bKash SDK behind `BkashPaymentAdapter` | The billing service only sees `PaymentGateway`. |
| Schema loading | Read `server/db/schema.sql` from the process working directory | Nitro rewrites `import.meta.url`, and `fileURLToPath` threw `file:///schema.sql` on Windows. |
| App start | Repository root | `npm start` and Selenium both start `node .output/server/index.mjs` from the repo root so the schema file resolves. |
| Reviews on my own PRs | Comment reviews, then merge or close | GitHub does not allow the author to formally approve or request-changes on their own pull request. |
