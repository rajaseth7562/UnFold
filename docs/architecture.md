# Architecture

This repository is a pnpm workspace monorepo: `apps/web` is an independently deployable Next.js application and `apps/api` is an independently deployable NestJS modular monolith. `packages/ui` contains the small shared presentational surface that web can consume; business rules remain in the API.

The API exposes versioned REST endpoints under `/api/v1`. Future Nest modules (auth, users, profiles, preferences, discovery, likes, matches, messages, notifications, moderation, AI, subscriptions, and admin) will own their routes and use cases. Socket.IO will be added only to messages, typing, presence, delivery/read status, and live notifications. Redis is deferred until those features need it.

Flutter will live under `apps/mobile` when initialized and will call the same API; no mobile-specific backend is planned. Media will use an S3-compatible storage adapter and database URL/metadata records, never repository files or database blobs. AI use will be routed through an API-only provider abstraction in a future `ai` module.
