# Campusly architecture

Campusly is a pnpm monorepo: `apps/web` is a Next.js client, `apps/api` is a NestJS modular monolith, and `packages/ui` provides shared presentation primitives. A future Flutter app will call the same `/api/v1` backend; no separate mobile business-logic service will be created.

The API has independent auth and profile modules. Email/password authentication establishes account control through bcrypt password hashes and an HTTP-only `campusly_session` cookie containing a signed JWT. The JWT is validated on protected requests and the account status is rechecked from PostgreSQL. A profile is a separate one-to-one record and its private date of birth must never be serialized to another user.

Authentication is deliberately not college verification. The system must independently determine account control, age eligibility, claimed institution, verification status, profile visibility, and discovery eligibility. No single `isVerified` field can represent these states.

Planned modules are `colleges`, `verification`, `privacy`, `discovery`, `connections`, `matches`, `messages`, `blocks`, `reports`, `moderation`, and `ai`. The colleges module owns a curated Indian directory; the verification module owns private evidence and state transitions; discovery receives only an eligibility projection. **My Campus** is the default server-side scope; **Explore India** is explicit and India-only. Socket.IO, Redis, and object storage are deferred until their relevant feature modules need them.
