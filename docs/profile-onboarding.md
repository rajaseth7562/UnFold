# Profile onboarding

Authenticated members complete eight short steps: welcome, basic profile, academics, interests, connection intent, visibility preference, privacy reminder, and completion.

Required for completion are a display name, one fixed Campusly avatar, a verified college, course/program, academic year, 3–8 interests, one or more connection intents, and a saved visibility preference. Bio is optional. Completion is derived on the server and reports both a percentage and missing fields.

Avatars are a fixed allow-list: `AVATAR_CORAL`, `AVATAR_LILAC`, `AVATAR_MINT`, `AVATAR_SKY`, `AVATAR_SUN`, and `AVATAR_PEACH`. No file upload, media storage, cloud credentials, or media metadata is introduced in this phase.

Visibility uses the existing privacy settings: `CAMPUS` enables the future campus scope, `INDIA` enables the future verified-India scope, and `PAUSED` disables discovery. Privacy defaults remain paused, so registration and incomplete onboarding never make a member discoverable. No discovery queries are implemented here.

`GET/PATCH /profile` is owner-only. The owner response includes private editable fields and completion status. `GET /profiles/:userId` remains an authenticated public representation with an explicit allow-list: it may contain the safe avatar ID and derived age, but never DOB, emails, verification attempts/details, tokens, or internal identifiers. A profile update has no college ID field and cannot change college verification.
