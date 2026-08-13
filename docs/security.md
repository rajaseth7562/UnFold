# Campusly security and safety

Campusly is 18+ only. The backend must require and persist an age confirmation during onboarding, validate date of birth where collected, and prevent access to dating or discovery functionality until eligibility is satisfied. A frontend checkbox alone is never sufficient.

College affiliation is a claim until verified. Verification uses approved institutional domains or a college-specific workflow; it must minimize data collection and never expose private email addresses, documents, or evidence. A verified badge communicates status, not the verification method.

The drafted auth layer uses bcrypt password hashing, a server-only JWT secret, HTTP-only `SameSite=Lax` session cookies, server-side account-status checks, DTO validation, narrow CORS, and baseline throttling. Before release, add email verification, password reset, CSRF protection appropriate to the cookie flow, session rotation/revocation, tighter auth rate limits, audit logging, and security tests.

Every private object access must be authorized server-side. Blocks, reports, account suspension, deletion, privacy/visibility controls, secure uploads, and moderation are mandatory before public discovery or messaging. Logs must redact credentials, verification details, private messages, and personal contact data.
