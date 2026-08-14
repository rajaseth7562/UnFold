# Verification attempt invariants

An institutional-email code is bound at creation to its CollegeVerification record, the exact College selected at that moment, and the encrypted institutional email used to deliver it. Confirmation derives the target only from the authenticated user's current claim and the stored attempt; clients never provide a college ID for confirmation.

Changing a selected college invalidates all outstanding attempts on the prior claim. Requesting a new code invalidates earlier outstanding attempts for the same claim. An attempt can verify a claim only if it is unexpired, unconsumed, not invalidated, associated with the authenticated user's claim, and has the same immutable college ID as that claim. These invariants prevent one college's code from verifying another college.
