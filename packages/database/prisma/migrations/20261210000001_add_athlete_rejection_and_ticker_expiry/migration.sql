-- Minor Migration: Add athlete rejection reason (FR-14.1) and live ticker expiry timestamp (FR-02.2)

ALTER TABLE "athletes"
  ADD COLUMN IF NOT EXISTS "rejection_reason" TEXT;

ALTER TABLE "news"
  ADD COLUMN IF NOT EXISTS "ticker_expires_at" TIMESTAMPTZ(6);
