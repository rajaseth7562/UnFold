# Database strategy

The current Prisma schema has the foundation only: `User` (email, bcrypt password hash, lifecycle status) and `Profile` (private date of birth, optional display name and bio). `Profile.userId` is unique, enforcing one profile per account. Date of birth is private account data; public representations calculate age only when appropriate.

The college identity migration now adds deliberately separate `College` (admin-managed Indian institution, official/short name, type, city/state, `countryCode = IN`, active state); `CollegeDomain` (institution-owned approved domain); and `CollegeVerification` (user, selected college, method, status, expiry/review timestamps). A user can have one current primary-college verification record. `AcademicInformation` (college, program/degree, batch/year) and `PrivacySettings` (discovery enabled, My Campus visibility, Explore India visibility, future contact controls) remain next additions.

Verification states are `UNVERIFIED`, `PENDING`, `VERIFIED`, `REJECTED`, `EXPIRED`, and `REVERIFY_REQUIRED`. Institutional emails, codes, raw enrollment numbers, documents, LinkedIn URLs, methods, and review metadata are private and must not be returned by public-profile queries. Alternative enrollment identifiers should be avoided; if required, protect and delete them after verification.

Blocks, reports, moderation, connections, matches, conversations, and messages are later migrations. Blocks must be checked in every interaction query; connection pairs require uniqueness; messages require participant authorization. A verification expiry must move the user to `REVERIFY_REQUIRED` without exposing them in discovery.
