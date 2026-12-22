-- DropIndex
DROP INDEX "verification_attempts_college_verification_id_expires_at_idx";

-- AlterTable
ALTER TABLE "profiles" ADD COLUMN     "avatar_config" JSONB,
ALTER COLUMN "profile_photo_id" SET DATA TYPE VARCHAR(255);

-- RenameIndex
ALTER INDEX "verification_attempts_college_verification_id_college_id_expire" RENAME TO "verification_attempts_college_verification_id_college_id_ex_idx";
