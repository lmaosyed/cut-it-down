ALTER TABLE "urls" ADD COLUMN "owner_principal_id" text;
--> statement-breakpoint
UPDATE "urls"
SET "owner_principal_id" = "owner_key_hash"
WHERE "owner_principal_id" IS NULL
  AND "owner_key_hash" IS NOT NULL;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "api_keys" (
	"key_hash" text PRIMARY KEY NOT NULL,
	"principal_id" text NOT NULL,
	"name" text DEFAULT 'default' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_used_at" timestamp with time zone,
	"revoked_at" timestamp with time zone
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "api_keys_principal_id_index" ON "api_keys" USING btree (principal_id);
