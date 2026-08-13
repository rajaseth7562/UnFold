CREATE TABLE "verification_attempts" (
  "id" UUID NOT NULL,
  "college_verification_id" UUID NOT NULL,
  "email_ciphertext" TEXT NOT NULL,
  "code_hash" VARCHAR(255) NOT NULL,
  "failed_code_attempts" INTEGER NOT NULL DEFAULT 0,
  "expires_at" TIMESTAMP(3) NOT NULL,
  "consumed_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "verification_attempts_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "verification_attempts_college_verification_id_expires_at_idx" ON "verification_attempts"("college_verification_id", "expires_at");
ALTER TABLE "verification_attempts" ADD CONSTRAINT "verification_attempts_college_verification_id_fkey" FOREIGN KEY ("college_verification_id") REFERENCES "college_verifications"("id") ON DELETE CASCADE ON UPDATE CASCADE;
