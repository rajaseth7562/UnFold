CREATE TYPE "ConnectionIntent" AS ENUM ('FRIENDSHIP', 'DATING', 'NEW_CONNECTIONS', 'OPEN_TO_SEEING_WHERE_IT_GOES');
ALTER TABLE "profiles" ADD COLUMN "course_program" VARCHAR(120);
ALTER TABLE "profiles" ADD COLUMN "academic_year" INTEGER;
ALTER TABLE "profiles" ADD COLUMN "interests" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "profiles" ADD COLUMN "connection_intents" "ConnectionIntent"[] NOT NULL DEFAULT ARRAY[]::"ConnectionIntent"[];
