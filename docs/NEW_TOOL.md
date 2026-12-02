# New tool: Swagger / OpenAPI

## Why I chose it

ClinicFlow has a Nitro REST API that the Vue pages and the Selenium tests both call. I needed a contract that a marker can read without opening every route file, and a check that fails when the JSON and the document drift apart. OpenAPI 3.1 is that contract. Swagger UI renders it at `/api-docs`.

## Comparison with Postman collections

| | OpenAPI (`openapi.yaml`) | Postman collections |
| --- | --- | --- |
| Lives in git as a diffable contract | Yes | Possible, but the collection is a Postman-shaped export |
| Rendered UI for the viva | Swagger UI at `/api-docs` | Postman app, not inside the site |
| Checked in unit tests | Ajv validates handler JSON against the schemas | Needs the Postman runner or Newman |
| How a new endpoint is added | Edit `openapi.yaml` and `server/http/routes.ts`. `tests/contract/openapi.test.ts` fails if they disagree | Edit the collection by hand or re-export it |

Postman is a better place to store example requests while exploring. It was rejected as the project contract because the spec would sit outside the test run.

## How it is used here

- The source of truth is `openapi.yaml` at the repo root.
- `server/routes/openapi.yaml.get.ts` serves it at `/openapi.yaml`.
- `pages/api-docs.vue` loads Swagger UI from `swagger-ui-dist` (copied into `public/swagger` by `scripts/copy-swagger.mjs` on install).
- `tests/contract/openapi.test.ts` builds a seeded in-memory database, calls the same handlers the routes call, and validates the JSON with Ajv. It also checks that every path in `server/http/routes.ts` exists in the spec.
- Login returns a bearer token. In Swagger UI, call `POST /api/auth/login`, then Authorize with that token. The browser UI uses the httpOnly cookie instead.

## My learning resources and honest evaluation

> TODO(me): List the tutorials, docs, and videos you actually used (title + URL).

> TODO(me): For each resource, say what was clear, what was confusing, and whether you would recommend it.

> TODO(me): Write 4-6 sentences evaluating how much you could explain the OpenAPI setup without notes in the viva.
