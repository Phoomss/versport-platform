-- =============================================================================
-- PostgreSQL 16 Initialization Script (SRS v1.1.0 / DEC-DB-001 Option A)
-- 1) Enable `citext` extension for case-insensitive username/email (`users`).
-- 2) Create non-superuser `versport_app` role (NOBYPASSRLS) so PostgreSQL RLS
--    cannot be bypassed by runtime application connections.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS citext;

DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'versport_app') THEN
    CREATE ROLE versport_app LOGIN PASSWORD 'change_me_app_password' NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
  END IF;
END
$$;

GRANT CONNECT ON DATABASE versport TO versport_app;
GRANT USAGE ON SCHEMA public TO versport_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO versport_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO versport_app;
