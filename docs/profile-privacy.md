# Profile privacy boundary

Campusly uses explicit profile presenters rather than serializing Prisma records directly. The public presenter allow-lists display name, derived age, verified college name/status, course/program, academic year, bio, interests, and connection intent. It has no path to include date of birth, password data, account email, institutional email, verification attempts, codes, metadata, privacy settings, or internal IDs.

The owner presenter is separate and may include the private date of birth and editable profile fields. `GET /profile` is owner-only. `GET /profiles/:userId` requires an authenticated viewer, rejects self access through the public path, and returns a visible target's public representation only. Future discovery must use this same public presenter rather than serializing database records.
