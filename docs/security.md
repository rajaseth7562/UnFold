# Security baseline

Authentication is deferred, but it will support password hashing through a proven library, verified email flows, short-lived session/token rotation, rate limits, Google OAuth, and later Apple OAuth. Secrets never reach web bundles.

The API currently enforces validation and a narrow CORS origin. Future modules must authorize every object access server-side; client identifiers alone are never authority. Uploads will validate type, size, ownership, malware/moderation policy, and use signed object-storage flows. Logging must redact tokens, passwords, contact data, and private messages.

Reports, blocks, privacy/visibility controls, suspension, and deletion are mandatory prerequisites for public discovery or messaging.
