ALTER TABLE "media_assets" ADD COLUMN "category" VARCHAR(80);

CREATE INDEX "media_assets_event_id_category_created_at_idx"
ON "media_assets"("event_id", "category", "created_at");
