# API conventions

All public application endpoints are versioned beneath `/api/v1`. The implemented endpoint is `GET /api/v1/health`, returning `200` and `{ "data": { "status": "ok", "service": "api" } }`.

Future successful responses use `{ "data": ... }`; list responses add `{ "meta": { "cursor", "hasMore" } }`. Validation errors use `{ "error": { "code", "message", "details" } }`. Nest's global validation pipe strips unknown fields and rejects unexpected input. Cursor pagination is preferred; filtering/sorting must be explicitly allow-listed.

Authentication guards, ownership checks, and role guards will be applied at controller boundaries. Planned routes include `/auth`, `/profile`, `/discover`, `/likes`, `/matches`, `/conversations`, and `/notifications`; their presence in this document does not mean they are implemented.
