ALTER TABLE "urls" ADD COLUMN "deleted_at" timestamp with time zone;
--> statement-breakpoint
ALTER TABLE "urls" ADD COLUMN "expires_at" timestamp with time zone;
--> statement-breakpoint
ALTER TABLE "urls" ADD COLUMN "owner_key_hash" text;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "urls_expires_at_index" ON "urls" USING btree (expires_at);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "urls_owner_key_hash_index" ON "urls" USING btree (owner_key_hash);
