# Campusly architecture

Campusly is a pnpm workspace monorepo. `apps/web` is the independently deployable Next.js web application; `apps/api` is the independently deployable NestJS modular monolith; `packages/ui` holds small shared presentation primitives. A future Flutter application in `apps/mobile` will consume the same versioned REST API and will not duplicate business rules.

The API is versioned under `/api/v1`. The current backend has a health module and an in-progress identity/profile foundation. The intended module boundaries are auth, users, profiles, colleges, verification, preferences, discovery, connections, matches, messages, notifications, moderation, reports, blocks, AI, subscriptions, and admin. These remain modules inside one deployable backend, not microservices.

Campus-first discovery is a backend rule: the default scope is **My Campus**, using the authenticated user's verified primary institute. **Explore India** is an explicit, India-only broader scope. Discovery, matching, and authorization remain deterministic server-side. AI will sit behind an API-only provider abstraction and can assist writing, moderation, and ranking later; it never makes authorization decisions.

PostgreSQL is the system of record. Object storage will hold media; PostgreSQL retains URLs, storage keys, metadata, and moderation state only. Socket.IO and Redis are deferred until durable conversations, presence, typing, delivery/read state, and real-time notifications are implemented.
