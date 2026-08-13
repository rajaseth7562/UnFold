# API conventions

All APIs are under `/api/v1`. Responses use `{ "data": ... }`; validation errors use `{ "error": { "code", "message", "details" } }`. Strict DTO validation, authentication, object-level authorization, cursor pagination, filter allow-lists, and rate limits are standard. Private verification data is never available through ordinary profile APIs.

Current routes are `GET /health`; `POST /auth/register`, `/auth/login`, `/auth/logout`; `GET /auth/me`; and owner-only `GET/PATCH /profile`. Authentication issues an HTTP-only `campusly_session` cookie and does not return hashes or tokens. Registration must be extended before launch to capture and enforce age eligibility; profile date of birth must never appear in public profile responses.

Planned boundaries: `/colleges` exposes active curated Indian institutions; `/verification` manages private initiation, confirmation, status, retries, and alternative-method handoff; `/onboarding` coordinates age, college, academic data, profile completion, and privacy. `/privacy`, `/blocks`, and `/reports` are protected owner actions. `/discover?scope=my-campus|explore-india` returns only public, eligible profiles—not a student directory. Eligibility is calculated server-side from age, account status, verified college, visibility, scope, preferences, and blocks.
