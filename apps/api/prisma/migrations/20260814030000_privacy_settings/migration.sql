CREATE TABLE "privacy_settings" (
  "id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "discovery_enabled" BOOLEAN NOT NULL DEFAULT false,
  "my_campus_visible" BOOLEAN NOT NULL DEFAULT true,
  "explore_india_visible" BOOLEAN NOT NULL DEFAULT false,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "privacy_settings_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "privacy_settings_user_id_key" ON "privacy_settings"("user_id");
ALTER TABLE "privacy_settings" ADD CONSTRAINT "privacy_settings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
