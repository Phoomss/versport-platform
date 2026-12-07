-- =============================================================================
-- PostgreSQL 16 Row-Level Security (RLS) Template — DEC-DB-001 Option A
-- Applied after Prisma migrations create the 25 tables.
--
-- Every tenant-scoped table enforces:
--   event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid
--
-- Application connections MUST use `versport_app` (non-superuser, NOBYPASSRLS).
-- `audit_logs` MUST revoke UPDATE and DELETE from `versport_app` (append-only).
-- =============================================================================

-- Example helper for enabling RLS on tenant-scoped tables in Phase 1:
-- ALTER TABLE <table_name> ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE <table_name> FORCE ROW LEVEL SECURITY;
-- CREATE POLICY tenant_isolation_policy ON <table_name>
--   USING (event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid)
--   WITH CHECK (event_id = NULLIF(current_setting('app.current_event_id', true), '')::uuid);

-- Append-only enforcement for audit_logs (SRS-DATA-05):
-- REVOKE UPDATE, DELETE ON TABLE audit_logs FROM versport_app;
