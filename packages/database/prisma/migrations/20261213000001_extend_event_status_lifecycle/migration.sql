-- Minor Migration: Extend event_status enum with pending & suspended lifecycle states (FR-13.4)
-- Supports approval workflow (draft -> pending -> active) and temporary event freeze (active <-> suspended).

ALTER TYPE "event_status" ADD VALUE IF NOT EXISTS 'pending';
ALTER TYPE "event_status" ADD VALUE IF NOT EXISTS 'suspended';
