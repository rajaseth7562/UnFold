CREATE TYPE "CollegeType" AS ENUM ('UNIVERSITY', 'INSTITUTE', 'COLLEGE', 'OTHER');
CREATE TYPE "CollegeVerificationStatus" AS ENUM ('UNVERIFIED', 'PENDING', 'VERIFIED', 'REJECTED', 'EXPIRED', 'REVERIFY_REQUIRED');
CREATE TYPE "VerificationMethod" AS ENUM ('EMAIL_DOMAIN', 'INSTITUTIONAL_WORKFLOW');

ALTER TABLE "users" ADD COLUMN "age_eligibility_confirmed_at" TIMESTAMP(3);

CREATE TABLE "colleges" (
  "id" UUID NOT NULL,
  "official_name" VARCHAR(200) NOT NULL,
  "short_name" VARCHAR(80),
  "type" "CollegeType" NOT NULL,
  "city" VARCHAR(100) NOT NULL,
  "state" VARCHAR(100) NOT NULL,
  "country_code" CHAR(2) NOT NULL DEFAULT 'IN',
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "colleges_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "colleges_official_name_key" ON "colleges"("official_name");
CREATE INDEX "colleges_country_code_is_active_idx" ON "colleges"("country_code", "is_active");

CREATE TABLE "college_domains" (
  "id" UUID NOT NULL,
  "college_id" UUID NOT NULL,
  "domain" VARCHAR(255) NOT NULL,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "college_domains_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "college_domains_domain_key" ON "college_domains"("domain");
CREATE INDEX "college_domains_college_id_is_active_idx" ON "college_domains"("college_id", "is_active");

CREATE TABLE "college_verifications" (
  "id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "college_id" UUID NOT NULL,
  "status" "CollegeVerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
  "method" "VerificationMethod",
  "expires_at" TIMESTAMP(3),
  "verified_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "college_verifications_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "college_verifications_user_id_key" ON "college_verifications"("user_id");
CREATE INDEX "college_verifications_college_id_status_idx" ON "college_verifications"("college_id", "status");
ALTER TABLE "college_domains" ADD CONSTRAINT "college_domains_college_id_fkey" FOREIGN KEY ("college_id") REFERENCES "colleges"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "college_verifications" ADD CONSTRAINT "college_verifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "college_verifications" ADD CONSTRAINT "college_verifications_college_id_fkey" FOREIGN KEY ("college_id") REFERENCES "colleges"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
