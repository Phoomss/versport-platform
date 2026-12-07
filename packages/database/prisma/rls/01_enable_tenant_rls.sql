-- =============================================================================
-- PostgreSQL 16 Row-Level Security (RLS) & Audit Immutability
-- Reference: SRS v1.1.0 §6.1 & §6.5 (DEC-DB-001 Option A / SRS-DATA-01 / SRS-DATA-05)
--
-- Platform Tables (NO tenant RLS):
--   events, users, refresh_tokens
--
-- Strict Tenant-Scoped Tables (20 tables — event_id NOT NULL):
--   event_memberships, venues, sports, divisions, teams, athletes,
--   entries, entry_athletes, matches, match_entries, match_rosters,
--   disputes, dispute_attachments, placements, certificates,
--   news, media_assets, scorekeeper_assignments, push_subscriptions,
--   notification_logs
--
-- Dual-Scope Tables (2 tables — event_id NULLABLE for platform rows):
--   audit_logs (append-only for versport_app), idempotency_keys
-- =============================================================================

DO $$
DECLARE
  tbl TEXT;
  strict_tenant_tables TEXT[] := ARRAY[
    'event_memberships',
    'venues',
    'sports',
    'divisions',
    'teams',
    'athletes',
    'entries',
    'entry_athletes',
    'matches',
    'match_entries',
    'match_rosters',
    'disputes',
    'dispute_attachments',
    'placements',
    'certificates',
    'news',
    'media_assets',
    'scorekeeper_assignments',
    'push_subscriptions',
    'notification_logs'
  ];
  dual_scope_tables TEXT[] := ARRAY[
    'audit_logs',
    'idempotency_keys'
  ];
BEGIN
  -- 1. Enable & Force RLS on all 20 strict tenant-scoped tables
  FOREACH tbl IN ARRAY strict_tenant_tables LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy ON %I;', tbl);
    EXECUTE format(
      'CREATE POLICY tenant_isolation_policy ON %I
         USING (event_id = NULLIF(current_setting(''app.current_event_id'', true), '''')::uuid)
         WITH CHECK (event_id = NULLIF(current_setting(''app.current_event_id'', true), '''')::uuid);',
      tbl
    );
  END LOOP;

  -- 2. Enable & Force RLS on dual-scope tables (tenant rows scoped by event_id; platform rows have event_id IS NULL)
  FOREACH tbl IN ARRAY dual_scope_tables LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_or_platform_policy ON %I;', tbl);
    EXECUTE format(
      'CREATE POLICY tenant_or_platform_policy ON %I
         USING (
           (NULLIF(current_setting(''app.current_event_id'', true), '''') IS NOT NULL
             AND event_id = NULLIF(current_setting(''app.current_event_id'', true), '''')::uuid)
           OR (NULLIF(current_setting(''app.current_event_id'', true), '''') IS NULL
             AND event_id IS NULL)
         )
         WITH CHECK (
           (NULLIF(current_setting(''app.current_event_id'', true), '''') IS NOT NULL
             AND event_id = NULLIF(current_setting(''app.current_event_id'', true), '''')::uuid)
           OR (NULLIF(current_setting(''app.current_event_id'', true), '''') IS NULL
             AND event_id IS NULL)
         );',
      tbl
    );
  END LOOP;

  -- 3. Grant least-privilege runtime access to versport_app & enforce append-only on audit_logs (SRS-DATA-05)
  IF EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = 'versport_app') THEN
    GRANT USAGE ON SCHEMA public TO versport_app;
    GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO versport_app;
    GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO versport_app;
    REVOKE UPDATE, DELETE ON TABLE "audit_logs" FROM versport_app;
  END IF;
END
$$;
