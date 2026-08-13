# API conventions

Public APIs are versioned under `/api/v1`. Successful responses use `{ "data": ... }`; list responses add cursor metadata. Validation errors use `{ "error": { "code", "message", "details" } }`. Cursor pagination, filter allow-lists, strict request DTOs, authentication guards, and object-level authorization are standard for every future module.

Implemented and drafted endpoints are `GET /health`, `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `GET /profile`, and `PATCH /profile`. The drafted session design uses an HTTP-only cookie and protected routes operate only on the authenticated owner; it has not yet been fully verified against a running database.

Planned Campusly endpoints are grouped by module rather than exposing internal data models: `/colleges` for searchable Indian institutes, `/college-verifications` for a user's claim and verification state, `/onboarding` for age confirmation and academic/profile setup, `/discover?scope=my-campus|explore-india`, `/connections`, `/matches`, `/conversations`, `/notifications`, `/blocks`, and `/reports`. `explore-india` is the only cross-campus scope; no global or international scope will be introduced.
