# Database strategy

PostgreSQL and Prisma are selected. The current Prisma schema deliberately has no models: no migration should be created before the requirements for profile privacy and account lifecycle are reviewed.

The initial proposed core is `User` (identity, lifecycle, verification), one-to-one `Profile`, `ProfilePhoto`, `Preference`, normalized `Interest` plus `UserInterest`, directional `Like`, and a canonical `Match` derived from reciprocal likes. Messaging adds `Conversation`, `ConversationParticipant`, and `Message`. Safety adds `Report` and `Block`; `Notification` and `Subscription` remain separate bounded areas.

All user-owned records carry a server-enforced owner or participant relation. Photos store object-storage key, URL, order, and moderation status only. IDs will use UUIDs; timestamps use UTC; deletion will be a defined lifecycle policy rather than an uncontrolled cascade.
