-- Bind each code to the immutable college target it was issued for and support explicit invalidation.
ALTER TABLE "verification_attempts" ADD COLUMN "college_id" UUID;
ALTER TABLE "verification_attempts" ADD COLUMN "invalidated_at" TIMESTAMP(3);

-- Existing attempts cannot safely be attributed after this migration and must never be consumed.
UPDATE "verification_attempts" AS attempt
SET "college_id" = verification."college_id", "invalidated_at" = CURRENT_TIMESTAMP
FROM "college_verifications" AS verification
WHERE attempt."college_verification_id" = verification."id";

ALTER TABLE "verification_attempts" ALTER COLUMN "college_id" SET NOT NULL;
CREATE INDEX "verification_attempts_college_verification_id_college_id_expires_at_idx" ON "verification_attempts"("college_verification_id", "college_id", "expires_at");
ALTER TABLE "verification_attempts" ADD CONSTRAINT "verification_attempts_college_id_fkey" FOREIGN KEY ("college_id") REFERENCES "colleges"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
