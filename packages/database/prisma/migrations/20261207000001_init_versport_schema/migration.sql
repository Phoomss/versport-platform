-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "citext";

-- CreateEnum
CREATE TYPE "event_status" AS ENUM ('draft', 'active', 'archived');

-- CreateEnum
CREATE TYPE "event_role" AS ENUM ('event_admin', 'team_manager', 'scorekeeper');

-- CreateEnum
CREATE TYPE "sport_category" AS ENUM ('team', 'individual');

-- CreateEnum
CREATE TYPE "division_format" AS ENUM ('knockout', 'round_robin', 'group_knockout', 'ranking', 'esports');

-- CreateEnum
CREATE TYPE "third_place_rule" AS ENUM ('single', 'shared');

-- CreateEnum
CREATE TYPE "score_type" AS ENUM ('points', 'sets', 'time', 'esports');

-- CreateEnum
CREATE TYPE "entry_status" AS ENUM ('active', 'withdrawn', 'disqualified');

-- CreateEnum
CREATE TYPE "entry_athlete_status" AS ENUM ('active', 'withdrawn', 'disqualified');

-- CreateEnum
CREATE TYPE "match_status" AS ENUM ('scheduled', 'live', 'finished', 'postponed', 'cancelled');

-- CreateEnum
CREATE TYPE "result_status" AS ENUM ('pending', 'live_provisional', 'submitted', 'verified', 'official', 'disputed');

-- CreateEnum
CREATE TYPE "match_outcome" AS ENUM ('win', 'loss', 'draw', 'bye', 'walkover', 'dq', 'cancelled');

-- CreateEnum
CREATE TYPE "medal_type" AS ENUM ('gold', 'silver', 'bronze', 'none');

-- CreateEnum
CREATE TYPE "certificate_status" AS ENUM ('active', 'revoked');

-- CreateEnum
CREATE TYPE "news_status" AS ENUM ('draft', 'scheduled', 'published', 'archived');

-- CreateEnum
CREATE TYPE "notification_channel" AS ENUM ('web_push', 'line');

-- CreateEnum
CREATE TYPE "dispute_status" AS ENUM ('open', 'under_review', 'upheld', 'dismissed');

-- CreateEnum
CREATE TYPE "notification_status" AS ENUM ('queued', 'sent', 'failed');

-- CreateTable
CREATE TABLE "events" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "institution_name" VARCHAR(255) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "team_label" VARCHAR(100) NOT NULL DEFAULT 'ทีม',
    "logo_url" VARCHAR(512),
    "hero_banner_url" VARCHAR(512),
    "favicon_url" VARCHAR(512),
    "theme_config" JSONB NOT NULL DEFAULT '{"schema_version":1}',
    "status" "event_status" NOT NULL DEFAULT 'draft',
    "is_public" BOOLEAN NOT NULL DEFAULT true,
    "start_date" DATE,
    "end_date" DATE,
    "timezone" VARCHAR(64) NOT NULL DEFAULT 'Asia/Bangkok',
    "registration_open_at" TIMESTAMPTZ(6),
    "registration_close_at" TIMESTAMPTZ(6),
    "approved_by" UUID,
    "approved_at" TIMESTAMPTZ(6),
    "cloned_from_event_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "username" CITEXT NOT NULL,
    "email" CITEXT NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "full_name" VARCHAR(255) NOT NULL,
    "is_super_admin" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "failed_login_count" INTEGER NOT NULL DEFAULT 0,
    "locked_until" TIMESTAMPTZ(6),
    "password_changed_at" TIMESTAMPTZ(6),
    "last_login_at" TIMESTAMPTZ(6),
    "must_change_password" BOOLEAN NOT NULL DEFAULT false,
    "mfa_secret" VARCHAR(255),
    "mfa_enabled" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_memberships" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "role" "event_role" NOT NULL,
    "team_id" UUID,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "event_memberships_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refresh_tokens" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token_hash" VARCHAR(255) NOT NULL,
    "token_family_id" UUID NOT NULL,
    "replaced_by_id" UUID,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "revoked_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "venues" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "location_note" TEXT,
    "map_lat" DECIMAL(9,6),
    "map_lng" DECIMAL(9,6),
    "map_image_url" VARCHAR(512),
    "qr_code_token" VARCHAR(128) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "venues_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sports" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "sport_category" "sport_category" NOT NULL DEFAULT 'team',
    "icon_url" VARCHAR(512),
    "cover_image" VARCHAR(512),
    "description" TEXT,
    "rules_content" TEXT,
    "rulebook_url" VARCHAR(512),
    "default_venue_id" UUID,
    "contact_info" VARCHAR(255),
    "min_athletes_per_team" INTEGER,
    "max_athletes_per_team" INTEGER,
    "default_match_duration_min" INTEGER NOT NULL DEFAULT 60,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "sports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "divisions" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "sport_id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "format" "division_format" NOT NULL,
    "third_place_rule" "third_place_rule" NOT NULL DEFAULT 'single',
    "score_type" "score_type" NOT NULL DEFAULT 'points',
    "tie_breaker_rules" JSONB NOT NULL DEFAULT '{"schema_version":1,"criteria":["points","head_to_head","goal_difference","goals_for","coin_toss"]}',
    "scoring_config" JSONB,
    "qualification_config" JSONB,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "divisions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "teams" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "short_name" VARCHAR(50),
    "color_hex" CHAR(7),
    "logo_url" VARCHAR(512),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "teams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "athletes" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "team_id" UUID NOT NULL,
    "identifier_type" VARCHAR(32) NOT NULL DEFAULT 'student_code',
    "student_code" VARCHAR(64) NOT NULL,
    "full_name" VARCHAR(255) NOT NULL,
    "photo_url" VARCHAR(512),
    "e_id_qr_token" TEXT NOT NULL,
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "consent_at" TIMESTAMPTZ(6),
    "anonymized_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "athletes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "entries" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "division_id" UUID NOT NULL,
    "team_id" UUID NOT NULL,
    "athlete_id" UUID,
    "group_name" VARCHAR(64),
    "seed_number" INTEGER,
    "status" "entry_status" NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "entry_athletes" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "entry_id" UUID NOT NULL,
    "athlete_id" UUID NOT NULL,
    "role_in_entry" VARCHAR(64),
    "status" "entry_athlete_status" NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "entry_athletes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "matches" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "division_id" UUID NOT NULL,
    "venue_id" UUID,
    "round_number" INTEGER NOT NULL,
    "match_number" INTEGER NOT NULL,
    "stage" VARCHAR(64),
    "group_name" VARCHAR(64),
    "start_at" TIMESTAMPTZ(6),
    "duration_minutes" INTEGER NOT NULL DEFAULT 60,
    "scheduled_end_at" TIMESTAMPTZ(6),
    "status" "match_status" NOT NULL DEFAULT 'scheduled',
    "is_bye" BOOLEAN NOT NULL DEFAULT false,
    "next_match_id" UUID,
    "next_slot" INTEGER,
    "loser_next_match_id" UUID,
    "loser_next_slot" INTEGER,
    "result_status" "result_status" NOT NULL DEFAULT 'pending',
    "obs_overlay_token" VARCHAR(128) NOT NULL,
    "reported_by" UUID,
    "verified_by" UUID,
    "is_unlocked" BOOLEAN NOT NULL DEFAULT false,
    "unlocked_by" UUID,
    "unlocked_at" TIMESTAMPTZ(6),
    "version" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "matches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "match_entries" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "match_id" UUID NOT NULL,
    "entry_id" UUID NOT NULL,
    "slot" INTEGER NOT NULL,
    "score_numeric" DECIMAL(12,3),
    "score_display" VARCHAR(64),
    "score_detail" JSONB,
    "outcome" "match_outcome",
    "rank_position" INTEGER,
    "version" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "match_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "match_rosters" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "match_id" UUID NOT NULL,
    "athlete_id" UUID NOT NULL,
    "entry_id" UUID NOT NULL,
    "checked_in_at" TIMESTAMPTZ(6),
    "checked_in_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "match_rosters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "disputes" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "match_id" UUID NOT NULL,
    "team_id" UUID NOT NULL,
    "submitted_by" UUID NOT NULL,
    "reason" TEXT NOT NULL,
    "status" "dispute_status" NOT NULL DEFAULT 'open',
    "reviewed_by" UUID,
    "decision_note" TEXT,
    "submitted_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "disputes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dispute_attachments" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "dispute_id" UUID NOT NULL,
    "file_url" VARCHAR(512) NOT NULL,
    "mime_type" VARCHAR(128) NOT NULL,
    "file_size_bytes" INTEGER NOT NULL,
    "uploaded_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dispute_attachments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "placements" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "division_id" UUID NOT NULL,
    "entry_id" UUID NOT NULL,
    "rank" INTEGER NOT NULL,
    "medal_type" "medal_type" NOT NULL DEFAULT 'none',
    "points" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "placements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "certificates" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "placement_id" UUID NOT NULL,
    "athlete_id" UUID,
    "verify_code" VARCHAR(32) NOT NULL,
    "pdf_url" VARCHAR(512),
    "status" "certificate_status" NOT NULL DEFAULT 'active',
    "issued_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revoked_at" TIMESTAMPTZ(6),
    "revoked_reason" TEXT,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "certificates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "news" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "author_id" UUID NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "category" VARCHAR(64) NOT NULL DEFAULT 'general',
    "content" TEXT NOT NULL,
    "cover_image" VARCHAR(512),
    "is_pinned" BOOLEAN NOT NULL DEFAULT false,
    "is_ticker" BOOLEAN NOT NULL DEFAULT false,
    "status" "news_status" NOT NULL DEFAULT 'draft',
    "published_at" TIMESTAMPTZ(6),
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "news_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_assets" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "match_id" UUID,
    "news_id" UUID,
    "file_url" VARCHAR(512) NOT NULL,
    "caption" VARCHAR(500),
    "mime_type" VARCHAR(128),
    "file_size_bytes" INTEGER,
    "uploaded_by" UUID NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "scorekeeper_assignments" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "membership_id" UUID NOT NULL,
    "sport_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "scorekeeper_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL,
    "event_id" UUID,
    "user_id" UUID,
    "action" VARCHAR(128) NOT NULL,
    "target_table" VARCHAR(64) NOT NULL,
    "target_id" UUID,
    "old_value" JSONB,
    "new_value" JSONB,
    "dispute_note" TEXT,
    "reason" TEXT,
    "ip_address" INET,
    "user_agent" VARCHAR(512),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "push_subscriptions" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "team_id" UUID,
    "channel" "notification_channel" NOT NULL,
    "endpoint_or_line_id" TEXT,
    "web_push_endpoint" TEXT,
    "p256dh" VARCHAR(255),
    "auth" VARCHAR(255),
    "line_user_id" VARCHAR(128),
    "notification_types" JSONB NOT NULL DEFAULT '[]',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_error_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "push_subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "idempotency_keys" (
    "id" UUID NOT NULL,
    "event_id" UUID,
    "user_id" UUID NOT NULL,
    "client_request_id" VARCHAR(128) NOT NULL,
    "endpoint" VARCHAR(255) NOT NULL,
    "request_hash" VARCHAR(128) NOT NULL,
    "response_status" INTEGER,
    "response_body" JSONB,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "idempotency_keys_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_logs" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "subscription_id" UUID NOT NULL,
    "match_id" UUID,
    "event_type" VARCHAR(64) NOT NULL,
    "dedup_key" VARCHAR(255) NOT NULL,
    "status" "notification_status" NOT NULL DEFAULT 'queued',
    "provider_error" TEXT,
    "sent_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "events_slug_key" ON "events"("slug");

-- CreateIndex
CREATE INDEX "events_status_idx" ON "events"("status");

-- CreateIndex
CREATE INDEX "events_approved_by_idx" ON "events"("approved_by");

-- CreateIndex
CREATE INDEX "events_cloned_from_event_id_idx" ON "events"("cloned_from_event_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "event_memberships_event_id_idx" ON "event_memberships"("event_id");

-- CreateIndex
CREATE INDEX "event_memberships_user_id_idx" ON "event_memberships"("user_id");

-- CreateIndex
CREATE INDEX "event_memberships_event_id_user_id_idx" ON "event_memberships"("event_id", "user_id");

-- CreateIndex
CREATE INDEX "event_memberships_team_id_event_id_idx" ON "event_memberships"("team_id", "event_id");

-- CreateIndex
CREATE UNIQUE INDEX "event_memberships_id_event_id_key" ON "event_memberships"("id", "event_id");

-- CreateIndex
CREATE UNIQUE INDEX "refresh_tokens_token_hash_key" ON "refresh_tokens"("token_hash");

-- CreateIndex
CREATE INDEX "refresh_tokens_user_id_idx" ON "refresh_tokens"("user_id");

-- CreateIndex
CREATE INDEX "refresh_tokens_token_family_id_idx" ON "refresh_tokens"("token_family_id");

-- CreateIndex
CREATE INDEX "refresh_tokens_expires_at_idx" ON "refresh_tokens"("expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "venues_qr_code_token_key" ON "venues"("qr_code_token");

-- CreateIndex
CREATE INDEX "venues_event_id_idx" ON "venues"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "venues_id_event_id_key" ON "venues"("id", "event_id");

-- CreateIndex
CREATE INDEX "sports_event_id_idx" ON "sports"("event_id");

-- CreateIndex
CREATE INDEX "sports_event_id_slug_idx" ON "sports"("event_id", "slug");

-- CreateIndex
CREATE INDEX "sports_default_venue_id_event_id_idx" ON "sports"("default_venue_id", "event_id");

-- CreateIndex
CREATE UNIQUE INDEX "sports_id_event_id_key" ON "sports"("id", "event_id");

-- CreateIndex
CREATE INDEX "divisions_event_id_idx" ON "divisions"("event_id");

-- CreateIndex
CREATE INDEX "divisions_sport_id_idx" ON "divisions"("sport_id");

-- CreateIndex
CREATE INDEX "divisions_event_id_sport_id_idx" ON "divisions"("event_id", "sport_id");

-- CreateIndex
CREATE UNIQUE INDEX "divisions_id_event_id_key" ON "divisions"("id", "event_id");

-- CreateIndex
CREATE UNIQUE INDEX "divisions_sport_id_name_key" ON "divisions"("sport_id", "name");

-- CreateIndex
CREATE INDEX "teams_event_id_idx" ON "teams"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "teams_id_event_id_key" ON "teams"("id", "event_id");

-- CreateIndex
CREATE UNIQUE INDEX "teams_event_id_name_key" ON "teams"("event_id", "name");

-- CreateIndex
CREATE UNIQUE INDEX "athletes_e_id_qr_token_key" ON "athletes"("e_id_qr_token");

-- CreateIndex
CREATE INDEX "athletes_event_id_idx" ON "athletes"("event_id");

-- CreateIndex
CREATE INDEX "athletes_team_id_event_id_idx" ON "athletes"("team_id", "event_id");

-- CreateIndex
CREATE UNIQUE INDEX "athletes_id_event_id_key" ON "athletes"("id", "event_id");

-- CreateIndex
CREATE UNIQUE INDEX "athletes_event_id_team_id_student_code_key" ON "athletes"("event_id", "team_id", "student_code");

-- CreateIndex
CREATE INDEX "entries_event_id_idx" ON "entries"("event_id");

-- CreateIndex
CREATE INDEX "entries_division_id_event_id_idx" ON "entries"("division_id", "event_id");

-- CreateIndex
CREATE INDEX "entries_team_id_idx" ON "entries"("team_id");

-- CreateIndex
CREATE INDEX "entries_team_id_event_id_idx" ON "entries"("team_id", "event_id");

-- CreateIndex
CREATE INDEX "entries_athlete_id_event_id_idx" ON "entries"("athlete_id", "event_id");

-- CreateIndex
CREATE UNIQUE INDEX "entries_id_event_id_key" ON "entries"("id", "event_id");

-- CreateIndex
CREATE INDEX "entry_athletes_event_id_entry_id_idx" ON "entry_athletes"("event_id", "entry_id");

-- CreateIndex
CREATE INDEX "entry_athletes_athlete_id_event_id_idx" ON "entry_athletes"("athlete_id", "event_id");

-- CreateIndex
CREATE UNIQUE INDEX "entry_athletes_entry_id_athlete_id_key" ON "entry_athletes"("entry_id", "athlete_id");

-- CreateIndex
CREATE UNIQUE INDEX "matches_obs_overlay_token_key" ON "matches"("obs_overlay_token");

-- CreateIndex
CREATE INDEX "matches_event_id_idx" ON "matches"("event_id");

-- CreateIndex
CREATE INDEX "matches_division_id_event_id_idx" ON "matches"("division_id", "event_id");

-- CreateIndex
CREATE INDEX "matches_venue_id_start_at_idx" ON "matches"("venue_id", "start_at");

-- CreateIndex
CREATE INDEX "matches_next_match_id_idx" ON "matches"("next_match_id");

-- CreateIndex
CREATE INDEX "matches_loser_next_match_id_idx" ON "matches"("loser_next_match_id");

-- CreateIndex
CREATE INDEX "matches_event_id_status_start_at_idx" ON "matches"("event_id", "status", "start_at");

-- CreateIndex
CREATE UNIQUE INDEX "matches_id_event_id_key" ON "matches"("id", "event_id");

-- CreateIndex
CREATE INDEX "match_entries_event_id_idx" ON "match_entries"("event_id");

-- CreateIndex
CREATE INDEX "match_entries_entry_id_idx" ON "match_entries"("entry_id");

-- CreateIndex
CREATE INDEX "match_entries_match_id_event_id_idx" ON "match_entries"("match_id", "event_id");

-- CreateIndex
CREATE INDEX "match_entries_entry_id_event_id_idx" ON "match_entries"("entry_id", "event_id");

-- CreateIndex
CREATE UNIQUE INDEX "match_entries_match_id_slot_key" ON "match_entries"("match_id", "slot");

-- CreateIndex
CREATE INDEX "match_rosters_event_id_idx" ON "match_rosters"("event_id");

-- CreateIndex
CREATE INDEX "match_rosters_athlete_id_idx" ON "match_rosters"("athlete_id");

-- CreateIndex
CREATE INDEX "match_rosters_entry_id_event_id_idx" ON "match_rosters"("entry_id", "event_id");

-- CreateIndex
CREATE UNIQUE INDEX "match_rosters_match_id_athlete_id_key" ON "match_rosters"("match_id", "athlete_id");

-- CreateIndex
CREATE INDEX "disputes_event_id_status_idx" ON "disputes"("event_id", "status");

-- CreateIndex
CREATE INDEX "disputes_match_id_event_id_idx" ON "disputes"("match_id", "event_id");

-- CreateIndex
CREATE INDEX "disputes_team_id_event_id_idx" ON "disputes"("team_id", "event_id");

-- CreateIndex
CREATE UNIQUE INDEX "disputes_id_event_id_key" ON "disputes"("id", "event_id");

-- CreateIndex
CREATE INDEX "dispute_attachments_event_id_idx" ON "dispute_attachments"("event_id");

-- CreateIndex
CREATE INDEX "dispute_attachments_dispute_id_event_id_idx" ON "dispute_attachments"("dispute_id", "event_id");

-- CreateIndex
CREATE INDEX "placements_event_id_idx" ON "placements"("event_id");

-- CreateIndex
CREATE INDEX "placements_entry_id_idx" ON "placements"("entry_id");

-- CreateIndex
CREATE INDEX "placements_division_id_event_id_idx" ON "placements"("division_id", "event_id");

-- CreateIndex
CREATE UNIQUE INDEX "placements_id_event_id_key" ON "placements"("id", "event_id");

-- CreateIndex
CREATE UNIQUE INDEX "placements_division_id_entry_id_key" ON "placements"("division_id", "entry_id");

-- CreateIndex
CREATE UNIQUE INDEX "certificates_verify_code_key" ON "certificates"("verify_code");

-- CreateIndex
CREATE INDEX "certificates_event_id_idx" ON "certificates"("event_id");

-- CreateIndex
CREATE INDEX "certificates_placement_id_idx" ON "certificates"("placement_id");

-- CreateIndex
CREATE INDEX "certificates_athlete_id_event_id_idx" ON "certificates"("athlete_id", "event_id");

-- CreateIndex
CREATE INDEX "news_event_id_status_published_at_idx" ON "news"("event_id", "status", "published_at");

-- CreateIndex
CREATE INDEX "news_author_id_idx" ON "news"("author_id");

-- CreateIndex
CREATE UNIQUE INDEX "news_id_event_id_key" ON "news"("id", "event_id");

-- CreateIndex
CREATE INDEX "media_assets_event_id_idx" ON "media_assets"("event_id");

-- CreateIndex
CREATE INDEX "media_assets_match_id_event_id_idx" ON "media_assets"("match_id", "event_id");

-- CreateIndex
CREATE INDEX "media_assets_news_id_event_id_idx" ON "media_assets"("news_id", "event_id");

-- CreateIndex
CREATE INDEX "media_assets_uploaded_by_idx" ON "media_assets"("uploaded_by");

-- CreateIndex
CREATE INDEX "scorekeeper_assignments_event_id_idx" ON "scorekeeper_assignments"("event_id");

-- CreateIndex
CREATE INDEX "scorekeeper_assignments_sport_id_idx" ON "scorekeeper_assignments"("sport_id");

-- CreateIndex
CREATE INDEX "scorekeeper_assignments_sport_id_event_id_idx" ON "scorekeeper_assignments"("sport_id", "event_id");

-- CreateIndex
CREATE UNIQUE INDEX "scorekeeper_assignments_membership_id_sport_id_key" ON "scorekeeper_assignments"("membership_id", "sport_id");

-- CreateIndex
CREATE INDEX "audit_logs_event_id_created_at_idx" ON "audit_logs"("event_id", "created_at");

-- CreateIndex
CREATE INDEX "audit_logs_user_id_created_at_idx" ON "audit_logs"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "audit_logs_target_table_target_id_idx" ON "audit_logs"("target_table", "target_id");

-- CreateIndex
CREATE UNIQUE INDEX "push_subscriptions_web_push_endpoint_key" ON "push_subscriptions"("web_push_endpoint");

-- CreateIndex
CREATE INDEX "push_subscriptions_event_id_channel_is_active_idx" ON "push_subscriptions"("event_id", "channel", "is_active");

-- CreateIndex
CREATE INDEX "push_subscriptions_team_id_event_id_idx" ON "push_subscriptions"("team_id", "event_id");

-- CreateIndex
CREATE UNIQUE INDEX "push_subscriptions_id_event_id_key" ON "push_subscriptions"("id", "event_id");

-- CreateIndex
CREATE INDEX "idempotency_keys_event_id_idx" ON "idempotency_keys"("event_id");

-- CreateIndex
CREATE INDEX "idempotency_keys_expires_at_idx" ON "idempotency_keys"("expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "idempotency_keys_user_id_client_request_id_key" ON "idempotency_keys"("user_id", "client_request_id");

-- CreateIndex
CREATE UNIQUE INDEX "notification_logs_dedup_key_key" ON "notification_logs"("dedup_key");

-- CreateIndex
CREATE INDEX "notification_logs_event_id_status_created_at_idx" ON "notification_logs"("event_id", "status", "created_at");

-- CreateIndex
CREATE INDEX "notification_logs_subscription_id_event_id_idx" ON "notification_logs"("subscription_id", "event_id");

-- CreateIndex
CREATE INDEX "notification_logs_match_id_event_id_idx" ON "notification_logs"("match_id", "event_id");

-- AddForeignKey
ALTER TABLE "events" ADD CONSTRAINT "events_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events" ADD CONSTRAINT "events_cloned_from_event_id_fkey" FOREIGN KEY ("cloned_from_event_id") REFERENCES "events"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_memberships" ADD CONSTRAINT "event_memberships_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_memberships" ADD CONSTRAINT "event_memberships_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_memberships" ADD CONSTRAINT "event_memberships_team_id_event_id_fkey" FOREIGN KEY ("team_id", "event_id") REFERENCES "teams"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_replaced_by_id_fkey" FOREIGN KEY ("replaced_by_id") REFERENCES "refresh_tokens"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "venues" ADD CONSTRAINT "venues_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sports" ADD CONSTRAINT "sports_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sports" ADD CONSTRAINT "sports_default_venue_id_event_id_fkey" FOREIGN KEY ("default_venue_id", "event_id") REFERENCES "venues"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "divisions" ADD CONSTRAINT "divisions_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "divisions" ADD CONSTRAINT "divisions_sport_id_event_id_fkey" FOREIGN KEY ("sport_id", "event_id") REFERENCES "sports"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "teams" ADD CONSTRAINT "teams_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "athletes" ADD CONSTRAINT "athletes_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "athletes" ADD CONSTRAINT "athletes_team_id_event_id_fkey" FOREIGN KEY ("team_id", "event_id") REFERENCES "teams"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entries" ADD CONSTRAINT "entries_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entries" ADD CONSTRAINT "entries_division_id_event_id_fkey" FOREIGN KEY ("division_id", "event_id") REFERENCES "divisions"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entries" ADD CONSTRAINT "entries_team_id_event_id_fkey" FOREIGN KEY ("team_id", "event_id") REFERENCES "teams"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entries" ADD CONSTRAINT "entries_athlete_id_event_id_fkey" FOREIGN KEY ("athlete_id", "event_id") REFERENCES "athletes"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entry_athletes" ADD CONSTRAINT "entry_athletes_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entry_athletes" ADD CONSTRAINT "entry_athletes_entry_id_event_id_fkey" FOREIGN KEY ("entry_id", "event_id") REFERENCES "entries"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entry_athletes" ADD CONSTRAINT "entry_athletes_athlete_id_event_id_fkey" FOREIGN KEY ("athlete_id", "event_id") REFERENCES "athletes"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_division_id_event_id_fkey" FOREIGN KEY ("division_id", "event_id") REFERENCES "divisions"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_venue_id_event_id_fkey" FOREIGN KEY ("venue_id", "event_id") REFERENCES "venues"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_next_match_id_event_id_fkey" FOREIGN KEY ("next_match_id", "event_id") REFERENCES "matches"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_loser_next_match_id_event_id_fkey" FOREIGN KEY ("loser_next_match_id", "event_id") REFERENCES "matches"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_reported_by_fkey" FOREIGN KEY ("reported_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_unlocked_by_fkey" FOREIGN KEY ("unlocked_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_entries" ADD CONSTRAINT "match_entries_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_entries" ADD CONSTRAINT "match_entries_match_id_event_id_fkey" FOREIGN KEY ("match_id", "event_id") REFERENCES "matches"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_entries" ADD CONSTRAINT "match_entries_entry_id_event_id_fkey" FOREIGN KEY ("entry_id", "event_id") REFERENCES "entries"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_rosters" ADD CONSTRAINT "match_rosters_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_rosters" ADD CONSTRAINT "match_rosters_match_id_event_id_fkey" FOREIGN KEY ("match_id", "event_id") REFERENCES "matches"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_rosters" ADD CONSTRAINT "match_rosters_athlete_id_event_id_fkey" FOREIGN KEY ("athlete_id", "event_id") REFERENCES "athletes"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_rosters" ADD CONSTRAINT "match_rosters_entry_id_event_id_fkey" FOREIGN KEY ("entry_id", "event_id") REFERENCES "entries"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_rosters" ADD CONSTRAINT "match_rosters_checked_in_by_fkey" FOREIGN KEY ("checked_in_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disputes" ADD CONSTRAINT "disputes_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disputes" ADD CONSTRAINT "disputes_match_id_event_id_fkey" FOREIGN KEY ("match_id", "event_id") REFERENCES "matches"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disputes" ADD CONSTRAINT "disputes_team_id_event_id_fkey" FOREIGN KEY ("team_id", "event_id") REFERENCES "teams"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disputes" ADD CONSTRAINT "disputes_submitted_by_fkey" FOREIGN KEY ("submitted_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disputes" ADD CONSTRAINT "disputes_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispute_attachments" ADD CONSTRAINT "dispute_attachments_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispute_attachments" ADD CONSTRAINT "dispute_attachments_dispute_id_event_id_fkey" FOREIGN KEY ("dispute_id", "event_id") REFERENCES "disputes"("id", "event_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispute_attachments" ADD CONSTRAINT "dispute_attachments_uploaded_by_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "placements" ADD CONSTRAINT "placements_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "placements" ADD CONSTRAINT "placements_division_id_event_id_fkey" FOREIGN KEY ("division_id", "event_id") REFERENCES "divisions"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "placements" ADD CONSTRAINT "placements_entry_id_event_id_fkey" FOREIGN KEY ("entry_id", "event_id") REFERENCES "entries"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "certificates" ADD CONSTRAINT "certificates_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "certificates" ADD CONSTRAINT "certificates_placement_id_event_id_fkey" FOREIGN KEY ("placement_id", "event_id") REFERENCES "placements"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "certificates" ADD CONSTRAINT "certificates_athlete_id_event_id_fkey" FOREIGN KEY ("athlete_id", "event_id") REFERENCES "athletes"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "news" ADD CONSTRAINT "news_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "news" ADD CONSTRAINT "news_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_match_id_event_id_fkey" FOREIGN KEY ("match_id", "event_id") REFERENCES "matches"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_news_id_event_id_fkey" FOREIGN KEY ("news_id", "event_id") REFERENCES "news"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_uploaded_by_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "scorekeeper_assignments" ADD CONSTRAINT "scorekeeper_assignments_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "scorekeeper_assignments" ADD CONSTRAINT "scorekeeper_assignments_membership_id_event_id_fkey" FOREIGN KEY ("membership_id", "event_id") REFERENCES "event_memberships"("id", "event_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "scorekeeper_assignments" ADD CONSTRAINT "scorekeeper_assignments_sport_id_event_id_fkey" FOREIGN KEY ("sport_id", "event_id") REFERENCES "sports"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "push_subscriptions" ADD CONSTRAINT "push_subscriptions_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "push_subscriptions" ADD CONSTRAINT "push_subscriptions_team_id_event_id_fkey" FOREIGN KEY ("team_id", "event_id") REFERENCES "teams"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "idempotency_keys" ADD CONSTRAINT "idempotency_keys_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "idempotency_keys" ADD CONSTRAINT "idempotency_keys_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_logs" ADD CONSTRAINT "notification_logs_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_logs" ADD CONSTRAINT "notification_logs_subscription_id_event_id_fkey" FOREIGN KEY ("subscription_id", "event_id") REFERENCES "push_subscriptions"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_logs" ADD CONSTRAINT "notification_logs_match_id_event_id_fkey" FOREIGN KEY ("match_id", "event_id") REFERENCES "matches"("id", "event_id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- =============================================================================
-- Database-Level CHECK Constraints (SRS-DATA-02 / DBA-17 / DBA-27)
-- =============================================================================

ALTER TABLE "events"
  ADD CONSTRAINT "chk_events_date_range"
  CHECK ("start_date" IS NULL OR "end_date" IS NULL OR "start_date" <= "end_date");

ALTER TABLE "event_memberships"
  ADD CONSTRAINT "chk_event_memberships_team_manager_team"
  CHECK ("role" <> 'team_manager' OR "team_id" IS NOT NULL);

ALTER TABLE "venues"
  ADD CONSTRAINT "chk_venues_map_lat_range"
  CHECK ("map_lat" IS NULL OR ("map_lat" >= -90 AND "map_lat" <= 90)),
  ADD CONSTRAINT "chk_venues_map_lng_range"
  CHECK ("map_lng" IS NULL OR ("map_lng" >= -180 AND "map_lng" <= 180));

ALTER TABLE "sports"
  ADD CONSTRAINT "chk_sports_athlete_quota"
  CHECK ("min_athletes_per_team" IS NULL OR "max_athletes_per_team" IS NULL OR "min_athletes_per_team" <= "max_athletes_per_team"),
  ADD CONSTRAINT "chk_sports_default_duration_positive"
  CHECK ("default_match_duration_min" > 0);

ALTER TABLE "teams"
  ADD CONSTRAINT "chk_teams_color_hex"
  CHECK ("color_hex" IS NULL OR "color_hex" ~ '^#[0-9A-Fa-f]{6}$');

ALTER TABLE "matches"
  ADD CONSTRAINT "chk_matches_no_self_next"
  CHECK ("next_match_id" IS NULL OR "next_match_id" <> "id"),
  ADD CONSTRAINT "chk_matches_no_self_loser_next"
  CHECK ("loser_next_match_id" IS NULL OR "loser_next_match_id" <> "id"),
  ADD CONSTRAINT "chk_matches_duration_positive"
  CHECK ("duration_minutes" > 0);

ALTER TABLE "placements"
  ADD CONSTRAINT "chk_placements_rank_medal"
  CHECK (
    "rank" >= 1 AND (
      ("medal_type" = 'gold' AND "rank" = 1) OR
      ("medal_type" = 'silver' AND "rank" = 2) OR
      ("medal_type" = 'bronze' AND "rank" = 3) OR
      "medal_type" = 'none'
    )
  );

-- =============================================================================
-- Partial Unique Indexes (Soft Delete & Active Certificate Uniqueness)
-- =============================================================================

CREATE UNIQUE INDEX "uq_sports_event_slug_active"
  ON "sports" ("event_id", "slug")
  WHERE "deleted_at" IS NULL;

CREATE UNIQUE INDEX "uq_news_event_slug_active"
  ON "news" ("event_id", "slug")
  WHERE "deleted_at" IS NULL;

CREATE UNIQUE INDEX "uq_certificates_active_placement_athlete"
  ON "certificates" ("placement_id", "athlete_id")
  WHERE "status" = 'active' AND "athlete_id" IS NOT NULL;

CREATE UNIQUE INDEX "uq_certificates_active_placement_team"
  ON "certificates" ("placement_id")
  WHERE "status" = 'active' AND "athlete_id" IS NULL;

-- =============================================================================
-- Domain Integrity Trigger: scorekeeper_assignments -> membership.role = 'scorekeeper'
-- (SRS v1.1.0 §6.3 #18 / DBA-29)
-- =============================================================================

CREATE OR REPLACE FUNCTION enforce_scorekeeper_membership_role()
RETURNS TRIGGER AS $$
DECLARE
  v_role event_role;
BEGIN
  SELECT "role" INTO v_role
  FROM "event_memberships"
  WHERE "id" = NEW."membership_id" AND "event_id" = NEW."event_id";

  IF v_role IS DISTINCT FROM 'scorekeeper' THEN
    RAISE EXCEPTION 'scorekeeper_assignments requires event_memberships.role = scorekeeper (membership_id=%)', NEW."membership_id"
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_scorekeeper_assignments_role_check
  BEFORE INSERT OR UPDATE ON "scorekeeper_assignments"
  FOR EACH ROW
  EXECUTE FUNCTION enforce_scorekeeper_membership_role();
