# Campusly security and safety

Campusly is 18+. The backend must record an affirmative age-eligibility confirmation at onboarding and validate date of birth when collected; a client-only checkbox is insufficient. An account may authenticate while remaining age-ineligible, college-unverified, hidden, or otherwise ineligible for discovery.

The existing auth foundation uses bcrypt (12 rounds), a server-only JWT secret, HTTP-only `SameSite=Lax` session cookies, account-status checks, validation pipes, narrow CORS, and baseline throttling. Before public launch it still requires email verification, password reset, CSRF protections appropriate to cookies, session rotation/revocation, stronger per-route rate limits, integration tests, and audit-safe logging.

College verification proves affiliation only. It uses approved domains for the selected institution or a separately approved alternative workflow. Institutional email, codes, registration/enrollment values, documents, review metadata, and methods are private. A badge such as “Campus Verified” means verified affiliation—not safety, trustworthiness, or a guaranteed genuine profile.

Users must control profile/discovery visibility, My Campus visibility, Explore India visibility, and later connection/message permissions. Blocks and reports are mandatory before public discovery or chat; enforcement belongs in backend queries and authorization, not only UI. Logs must redact passwords, tokens, codes, emails, student identifiers, messages, and moderation data. Media requires private object storage, validation, scanning, and signed access where appropriate.
