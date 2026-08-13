# Database strategy

PostgreSQL and Prisma are used. The currently drafted schema contains the smallest identity foundation: `User` with unique email, password hash, lifecycle status, timestamps, and one `Profile`; `Profile` currently has display name, date of birth, and bio. The draft migration is not yet generated/verified locally because Prisma's engine download is blocked in this environment.

Campusly's next reviewed migration should add `College` (Indian institute identity, canonical name, city/state, active status), `CollegeDomain` (approved institutional domains), and `CollegeVerification` (user, claimed college, method, status, reviewed timestamps and minimal evidence reference). Verification states should be `UNVERIFIED`, `PENDING`, `VERIFIED`, and `REJECTED`. A public profile exposes only the resulting verified state, never an email address or verification evidence.

`AcademicInformation` should be kept separate from `Profile` and store only the program/degree, year or batch, and primary college relationship needed for Campusly. Future normalized entities include interests, preferences, connections/likes, matches, conversations, messages, blocks, reports, and notifications. A connection must have a canonical pair uniqueness constraint; messages must belong to an authorized conversation; blocks must be checked by every interaction query.

All user-owned records require server-enforced ownership or membership. IDs are UUIDs, timestamps are UTC, and account deletion must use a defined lifecycle policy. Campusly supports Indian colleges only in the current product scope; the data model may carry country code `IN` for validation without introducing global discovery.
