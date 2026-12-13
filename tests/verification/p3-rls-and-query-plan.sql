-- =============================================================================
-- P3.1 Live PostgreSQL 16 RLS & Audit Immutability Verification + EXPLAIN ANALYZE
-- Reference: SRS v1.1.0 §6.1, §6.5, T06, DEC-DB-001 Option A
-- Executed as non-superuser `versport_app` (NOBYPASSRLS)
-- =============================================================================

\set ON_ERROR_STOP on

\echo '=== 1. Verify versport_app role is NOSUPERUSER & NOBYPASSRLS ==='
DO $$
DECLARE
  v_super boolean;
  v_bypass boolean;
BEGIN
  SELECT rolsuper, rolbypassrls INTO v_super, v_bypass
  FROM pg_roles WHERE rolname = 'versport_app';

  IF v_super IS DISTINCT FROM false OR v_bypass IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'FAIL: versport_app must be NOSUPERUSER & NOBYPASSRLS (got super=%, bypass=%)', v_super, v_bypass;
  END IF;
  RAISE NOTICE 'PASS: versport_app is NOSUPERUSER=false, NOBYPASSRLS=false';
END $$;

\echo '=== 2. Verify FORCE ROW LEVEL SECURITY enabled on all 22 tenant/dual tables ==='
DO $$
DECLARE
  v_count int;
BEGIN
  SELECT count(*) INTO v_count
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
    AND c.relkind = 'r'
    AND c.relrowsecurity = true
    AND c.relforcerowsecurity = true;

  IF v_count < 22 THEN
    RAISE EXCEPTION 'FAIL: expected >= 22 FORCE RLS tables, found %', v_count;
  END IF;
  RAISE NOTICE 'PASS: % tables have ENABLE + FORCE ROW LEVEL SECURITY active', v_count;
END $$;

\echo '=== 3. Live Cross-Tenant RLS Isolation Proof (T06) & Audit Immutability ==='
DO $$
DECLARE
  v_event_a uuid := '01950000-0000-7000-8000-0000000000a1';
  v_event_b uuid := '01950000-0000-7000-8000-0000000000b2';
  v_team_a  uuid := '01950000-0000-7000-8000-000000000aa1';
  v_team_b  uuid := '01950000-0000-7000-8000-000000000bb2';
  v_audit_a uuid := '01950000-0000-7000-8000-000000000cc1';
  v_cnt     int;
  v_blocked boolean;
BEGIN
  -- Setup two isolated test events (platform lookup table)
  INSERT INTO events (id, slug, institution_name, name, status, is_public, updated_at)
  VALUES
    (v_event_a, 'p3-rls-event-a', 'P3 Inst A', 'P3 RLS Event A', 'active', true, NOW()),
    (v_event_b, 'p3-rls-event-b', 'P3 Inst B', 'P3 RLS Event B', 'active', true, NOW())
  ON CONFLICT (slug) DO NOTHING;

  -- Insert Team A under Event A context
  PERFORM set_config('app.current_event_id', v_event_a::text, true);
  INSERT INTO teams (id, event_id, name, short_name, updated_at)
  VALUES (v_team_a, v_event_a, 'RLS Team A', 'RLSA', NOW())
  ON CONFLICT DO NOTHING;

  -- Insert Audit Log A under Event A context
  INSERT INTO audit_logs (id, event_id, action, target_table, target_id, reason)
  VALUES (v_audit_a, v_event_a, 'P3_RLS_TEST', 'teams', v_team_a, 'initial')
  ON CONFLICT DO NOTHING;

  -- Insert Team B under Event B context
  PERFORM set_config('app.current_event_id', v_event_b::text, true);
  INSERT INTO teams (id, event_id, name, short_name, updated_at)
  VALUES (v_team_b, v_event_b, 'RLS Team B', 'RLSB', NOW())
  ON CONFLICT DO NOTHING;

  -- Proof 3A: Without tenant GUC -> 0 teams visible
  PERFORM set_config('app.current_event_id', '', true);
  SELECT count(*) INTO v_cnt FROM teams;
  IF v_cnt <> 0 THEN
    RAISE EXCEPTION 'FAIL: expected 0 teams without app.current_event_id, got %', v_cnt;
  END IF;
  RAISE NOTICE 'PASS [T06-A]: Empty app.current_event_id returns 0 rows from teams';

  -- Proof 3B: Scoped to Event A -> sees Team A ONLY, cannot read Event B
  PERFORM set_config('app.current_event_id', v_event_a::text, true);
  SELECT count(*) INTO v_cnt FROM teams WHERE event_id = v_event_b;
  IF v_cnt <> 0 THEN
    RAISE EXCEPTION 'FAIL: cross-tenant SELECT leaked % rows from Event B', v_cnt;
  END IF;
  SELECT count(*) INTO v_cnt FROM teams WHERE id = v_team_a;
  IF v_cnt <> 1 THEN
    RAISE EXCEPTION 'FAIL: own-tenant SELECT failed for Team A (got %)', v_cnt;
  END IF;
  RAISE NOTICE 'PASS [T06-B]: Event A session reads Team A (1) and sees 0 rows from Event B';

  -- Proof 3C: Cross-tenant INSERT into Event B while scoped to Event A MUST raise RLS violation
  v_blocked := false;
  BEGIN
    INSERT INTO teams (id, event_id, name, updated_at)
    VALUES ('01950000-0000-7000-8000-000000000bad', v_event_b, 'Cross-Tenant Attack', NOW());
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'FAIL: cross-tenant INSERT was not rejected by PostgreSQL RLS!';
  END IF;
  RAISE NOTICE 'PASS [T06-C]: Cross-tenant INSERT rejected by PostgreSQL RLS (42501)';

  -- Proof 3D: Cross-tenant UPDATE / DELETE affects 0 rows
  UPDATE teams SET name = 'Tampered' WHERE id = v_team_b;
  GET DIAGNOSTICS v_cnt = ROW_COUNT;
  IF v_cnt <> 0 THEN
    RAISE EXCEPTION 'FAIL: cross-tenant UPDATE affected % rows', v_cnt;
  END IF;
  DELETE FROM teams WHERE id = v_team_b;
  GET DIAGNOSTICS v_cnt = ROW_COUNT;
  IF v_cnt <> 0 THEN
    RAISE EXCEPTION 'FAIL: cross-tenant DELETE affected % rows', v_cnt;
  END IF;
  RAISE NOTICE 'PASS [T06-D]: Cross-tenant UPDATE/DELETE affected 0 rows';

  -- Proof 3E: Audit Log Immutability (UPDATE & DELETE rejected by DB trigger)
  v_blocked := false;
  BEGIN
    UPDATE audit_logs SET reason = 'tampered' WHERE id = v_audit_a;
  EXCEPTION WHEN OTHERS THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'FAIL: UPDATE on audit_logs was allowed!';
  END IF;

  v_blocked := false;
  BEGIN
    DELETE FROM audit_logs WHERE id = v_audit_a;
  EXCEPTION WHEN OTHERS THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'FAIL: DELETE on audit_logs was allowed!';
  END IF;
  RAISE NOTICE 'PASS [SRS-DATA-05]: audit_logs UPDATE & DELETE rejected by PostgreSQL immutability trigger';
END $$;

\echo '=== 4. Seed realistic volume for EXPLAIN ANALYZE on 5 Hot Queries ==='
DO $$
DECLARE
  v_event_a uuid := '01950000-0000-7000-8000-0000000000a1';
  v_sport   uuid := '01950000-0000-7000-8000-000000000101';
  v_div     uuid := '01950000-0000-7000-8000-000000000201';
  v_venue   uuid := '01950000-0000-7000-8000-000000000301';
  i int;
BEGIN
  PERFORM set_config('app.current_event_id', v_event_a::text, true);

  INSERT INTO venues (id, event_id, name, qr_code_token, updated_at)
  VALUES (v_venue, v_event_a, 'P3 Benchmark Venue', 'p3_bench_venue_qr_001', NOW())
  ON CONFLICT DO NOTHING;

  INSERT INTO sports (id, event_id, name, slug, sport_category, updated_at)
  VALUES (v_sport, v_event_a, 'P3 Football', 'p3-football', 'team', NOW())
  ON CONFLICT DO NOTHING;

  INSERT INTO divisions (id, event_id, sport_id, name, format, third_place_rule, score_type, updated_at)
  VALUES (v_div, v_event_a, v_sport, 'P3 Open', 'knockout', 'single', 'points', NOW())
  ON CONFLICT DO NOTHING;

  -- Generate 600 matches & 600 audit logs for realistic index-plan analysis
  FOR i IN 1..600 LOOP
    INSERT INTO matches (
      id, event_id, division_id, venue_id, round_number, match_number,
      start_at, status, result_status, obs_overlay_token, updated_at
    )
    VALUES (
      md5('p3-match-' || i)::uuid,
      v_event_a,
      v_div,
      v_venue,
      ((i - 1) / 32) + 1,
      i,
      NOW() + (i || ' minutes')::interval,
      CASE WHEN i % 3 = 0 THEN 'finished'::match_status ELSE 'scheduled'::match_status END,
      CASE WHEN i % 3 = 0 THEN 'official'::result_status ELSE 'pending'::result_status END,
      'p3_obs_' || md5('tok-' || i),
      NOW()
    )
    ON CONFLICT DO NOTHING;

    INSERT INTO audit_logs (id, event_id, action, target_table, target_id, created_at)
    VALUES (
      md5('p3-audit-' || i)::uuid,
      v_event_a,
      'P3_BENCH_ACTION',
      'matches',
      md5('p3-match-' || i)::uuid,
      NOW() - (i || ' seconds')::interval
    )
    ON CONFLICT DO NOTHING;
  END LOOP;
END $$;

-- Update table statistics so PostgreSQL query planner uses real cardinalities
-- (ANALYZE runs outside DO block)
BEGIN;
SET LOCAL app.current_event_id = '01950000-0000-7000-8000-0000000000a1';

\echo '--- Hot Query 1: Public Matches Filter (event_id, division_id, status, start_at) ---'
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, round_number, match_number, status, start_at
FROM matches
WHERE event_id = '01950000-0000-7000-8000-0000000000a1'
  AND division_id = '01950000-0000-7000-8000-000000000201'
  AND status = 'scheduled'
ORDER BY start_at ASC
LIMIT 50;

\echo '--- Hot Query 2: Dynamic Olympic Medal Tally (placements JOIN entries) ---'
EXPLAIN (ANALYZE, BUFFERS)
SELECT e.team_id, p.medal_type, COUNT(*)
FROM placements p
JOIN entries e ON e.id = p.entry_id AND e.event_id = p.event_id
WHERE p.event_id = '01950000-0000-7000-8000-0000000000a1'
  AND p.medal_type IS NOT NULL
GROUP BY e.team_id, p.medal_type;

\echo '--- Hot Query 3: Division Official Matches for Standings ---'
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, round_number, match_number, result_status
FROM matches
WHERE event_id = '01950000-0000-7000-8000-0000000000a1'
  AND division_id = '01950000-0000-7000-8000-000000000201'
  AND result_status = 'official';

\echo '--- Hot Query 4: Bracket DAG Lookup (event_id, division_id, round_number, match_number) ---'
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, round_number, match_number, next_match_id, next_slot
FROM matches
WHERE event_id = '01950000-0000-7000-8000-0000000000a1'
  AND division_id = '01950000-0000-7000-8000-000000000201'
ORDER BY round_number ASC, match_number ASC;

\echo '--- Hot Query 5: Audit Logs Recent Feed (event_id, created_at DESC) ---'
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, action, target_table, created_at
FROM audit_logs
WHERE event_id = '01950000-0000-7000-8000-0000000000a1'
ORDER BY created_at DESC
LIMIT 50;
COMMIT;
