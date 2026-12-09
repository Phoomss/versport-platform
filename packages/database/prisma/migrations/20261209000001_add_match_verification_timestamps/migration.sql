-- Minor Migration: Add explicit match result verification & officialization timestamps
-- Supports exact 30-minute Dispute Window enforcement (BR-008, FR-11.2, DEC-BIZ-011).

ALTER TABLE "matches"
  ADD COLUMN IF NOT EXISTS "verified_at" TIMESTAMPTZ(6),
  ADD COLUMN IF NOT EXISTS "officialized_at" TIMESTAMPTZ(6);
