-- =============================================================================
-- Migration: Add SECURITY DEFINER token-to-event_id resolver functions (P3.1/P3.2)
-- Allows public token-only endpoints (OBS overlay, E-Certificate verify, Venue QR)
-- to resolve `event_id` safely under PostgreSQL 16 FORCE ROW LEVEL SECURITY
-- (`versport_app` NOBYPASSRLS) without weakening tenant isolation.
-- Each function returns ONLY `event_id uuid` (zero domain/PII fields).
-- =============================================================================

CREATE OR REPLACE FUNCTION public.resolve_obs_token_event_id(p_token TEXT)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT event_id
  FROM public.matches
  WHERE obs_overlay_token = p_token
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.resolve_certificate_verify_event_id(p_verify_code TEXT)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT event_id
  FROM public.certificates
  WHERE verify_code = p_verify_code
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.resolve_venue_qr_event_id(p_qr_token TEXT)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT event_id
  FROM public.venues
  WHERE qr_code_token = p_qr_token
  LIMIT 1;
$$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'versport_app') THEN
    GRANT EXECUTE ON FUNCTION public.resolve_obs_token_event_id(TEXT) TO versport_app;
    GRANT EXECUTE ON FUNCTION public.resolve_certificate_verify_event_id(TEXT) TO versport_app;
    GRANT EXECUTE ON FUNCTION public.resolve_venue_qr_event_id(TEXT) TO versport_app;
  END IF;
END
$$;
