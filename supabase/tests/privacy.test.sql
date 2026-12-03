-- Core privacy rules: who can see, change, follow, like and comment on what.
-- Run with supabase/tests/run.sh (each test file runs in its own transaction).
\set ON_ERROR_STOP 1
SET client_min_messages = warning;

-- alice: public, posts drinks.  bob: follows alice.  carol: stranger.
-- dave: private.  erin: blocked by alice.  frank: shares a night out with alice.
INSERT INTO auth.users (id, email, raw_user_meta_data) VALUES
 ('20000000-0000-0000-0000-00000000000a','alice@x','{"username":"alice"}'),
 ('20000000-0000-0000-0000-00000000000b','bob@x','{"username":"bob"}'),
 ('20000000-0000-0000-0000-00000000000c','carol@x','{"username":"carol"}'),
 ('20000000-0000-0000-0000-00000000000d','dave@x','{"username":"dave"}'),
 ('20000000-0000-0000-0000-00000000000e','erin@x','{"username":"erin"}'),
 ('20000000-0000-0000-0000-00000000000f','frank@x','{"username":"frank"}');
UPDATE public.profiles SET onboarded = true WHERE id::text LIKE '20000000-%';
UPDATE public.profiles SET is_private = true WHERE username = 'dave';

CREATE TEMP TABLE ids AS SELECT
 '20000000-0000-0000-0000-00000000000a'::uuid alice, '20000000-0000-0000-0000-00000000000b'::uuid bob,
 '20000000-0000-0000-0000-00000000000c'::uuid carol, '20000000-0000-0000-0000-00000000000d'::uuid dave,
 '20000000-0000-0000-0000-00000000000e'::uuid erin, '20000000-0000-0000-0000-00000000000f'::uuid frank,
 '21000000-0000-0000-0000-000000000001'::uuid night;
GRANT SELECT ON ids TO anon, authenticated;

INSERT INTO public.follows (follower_id, following_id) SELECT bob, alice FROM ids;
INSERT INTO public.sessions (id, user_id, title, started_at) SELECT night, alice, 'Night out', now() - interval '1 hour' FROM ids;
INSERT INTO public.session_members (session_id, user_id, role) SELECT night, frank, 'guest' FROM ids;
INSERT INTO public.user_blocks (blocker_id, blocked_id) SELECT alice, erin FROM ids;
-- alice: one drink at home, one in the night out.  dave: one drink.
INSERT INTO public.drink_logs (id, user_id, session_id, drink_type, quantity)
 SELECT '22000000-0000-0000-0000-000000000001'::uuid, alice, NULL::uuid, 'beer', 1 FROM ids UNION ALL
 SELECT '22000000-0000-0000-0000-000000000002', alice, night, 'wine', 1 FROM ids UNION ALL
 SELECT '22000000-0000-0000-0000-000000000003', dave, NULL, 'beer', 1 FROM ids;

CREATE FUNCTION pg_temp.act(u uuid) RETURNS void LANGUAGE sql AS $$
  SELECT set_config('request.jwt.claim.sub', coalesce(u::text, ''), false) $$;
CREATE FUNCTION pg_temp.visible_drinks() RETURNS bigint LANGUAGE sql AS $$
  SELECT count(*) FROM public.drink_logs WHERE id::text LIKE '22000000-%' $$;

-- ── Seeing drinks ──
SET ROLE authenticated;
SELECT pg_temp.act((SELECT alice FROM ids));
DO $$ BEGIN ASSERT pg_temp.visible_drinks() = 2, 'owner sees own drinks'; END $$;
SELECT pg_temp.act((SELECT bob FROM ids));
DO $$ BEGIN ASSERT pg_temp.visible_drinks() = 2, 'follower sees followed drinks'; END $$;
SELECT pg_temp.act((SELECT carol FROM ids));
DO $$ BEGIN ASSERT pg_temp.visible_drinks() = 0, 'stranger sees nothing'; END $$;
SELECT pg_temp.act((SELECT frank FROM ids));
DO $$ BEGIN
  ASSERT pg_temp.visible_drinks() = 1, 'night-out member sees only that night''s drinks';
  ASSERT (SELECT session_id FROM public.drink_logs WHERE id::text LIKE '22000000-%') = (SELECT night FROM ids);
END $$;
RESET ROLE;
SET ROLE anon; SELECT pg_temp.act(NULL);
DO $$ BEGIN ASSERT pg_temp.visible_drinks() = 0, 'signed out sees nothing'; END $$;
RESET ROLE;

-- ── The feed RPC ──
SET ROLE authenticated;
SELECT pg_temp.act((SELECT bob FROM ids));
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM public.get_feed((SELECT bob FROM ids), 50, 0) WHERE id::text LIKE '22000000-%') = 2, 'bob''s feed has alice''s drinks';
  ASSERT (SELECT count(*) FROM public.get_feed((SELECT dave FROM ids), 50, 0)) = 0, 'cannot read a private user''s drinks via get_feed';
END $$;
SELECT pg_temp.act((SELECT carol FROM ids));
DO $$ BEGIN
  -- Asking for someone else's feed returns only what you could see anyway: alice's own public drinks.
  ASSERT NOT EXISTS (SELECT 1 FROM public.get_feed((SELECT bob FROM ids), 50, 0) WHERE user_id <> (SELECT bob FROM ids)),
    'cannot read another user''s feed';
END $$;
SELECT pg_temp.act((SELECT erin FROM ids));
DO $$ BEGIN
  ASSERT NOT EXISTS (SELECT 1 FROM public.get_feed((SELECT alice FROM ids), 50, 0)), 'blocked user gets nothing of alice''s';
END $$;
RESET ROLE;

-- ── Changing drinks ──
SET ROLE authenticated;
SELECT pg_temp.act((SELECT carol FROM ids));
DO $$ BEGIN
  BEGIN
    INSERT INTO public.drink_logs (user_id, drink_type, quantity) VALUES ((SELECT alice FROM ids), 'beer', 1);
    RAISE EXCEPTION 'logged a drink as someone else';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SELECT pg_temp.act((SELECT bob FROM ids));
UPDATE public.drink_logs SET quantity = 99 WHERE id = '22000000-0000-0000-0000-000000000001';
DELETE FROM public.drink_logs WHERE id = '22000000-0000-0000-0000-000000000001';
SELECT pg_temp.act((SELECT alice FROM ids));
DO $$ BEGIN
  ASSERT (SELECT quantity FROM public.drink_logs WHERE id = '22000000-0000-0000-0000-000000000001') = 1, 'follower cannot edit';
  BEGIN
    UPDATE public.drink_logs SET user_id = (SELECT bob FROM ids) WHERE id = '22000000-0000-0000-0000-000000000001';
    RAISE EXCEPTION 'reassigned a drink to someone else';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
DO $$ BEGIN ASSERT (SELECT count(*) FROM public.drink_logs WHERE id::text LIKE '22000000-%') = 3, 'nothing deleted by others'; END $$;

-- ── Following ──
SET ROLE authenticated;
SELECT pg_temp.act((SELECT carol FROM ids));
DO $$ BEGIN
  BEGIN
    INSERT INTO public.follows (follower_id, following_id) VALUES ((SELECT carol FROM ids), (SELECT dave FROM ids));
    RAISE EXCEPTION 'followed a private user without a request';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN
    INSERT INTO public.follows (follower_id, following_id) VALUES ((SELECT bob FROM ids), (SELECT carol FROM ids));
    RAISE EXCEPTION 'made someone else follow';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
INSERT INTO public.follow_requests (requester_id, target_id) SELECT carol, dave FROM ids;
SELECT pg_temp.act((SELECT erin FROM ids));
DO $$ BEGIN
  BEGIN
    INSERT INTO public.follows (follower_id, following_id) VALUES ((SELECT erin FROM ids), (SELECT alice FROM ids));
    RAISE EXCEPTION 'blocked user followed the blocker';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  ASSERT NOT EXISTS (SELECT 1 FROM public.user_blocks), 'blocks are private to the blocker';
END $$;
-- dave approves carol; now carol sees dave's drink.
SELECT pg_temp.act((SELECT dave FROM ids));
SELECT public.accept_follow_request((SELECT carol FROM ids));
SELECT pg_temp.act((SELECT carol FROM ids));
DO $$ BEGIN
  ASSERT EXISTS (SELECT 1 FROM public.drink_logs WHERE id = '22000000-0000-0000-0000-000000000003'), 'approved follower sees private drinks';
END $$;
RESET ROLE;

-- ── Likes and comments ──
SET ROLE authenticated;
SELECT pg_temp.act((SELECT erin FROM ids));
DO $$ BEGIN
  BEGIN
    INSERT INTO public.drink_likes (drink_log_id, user_id) VALUES ('22000000-0000-0000-0000-000000000001', (SELECT erin FROM ids));
    RAISE EXCEPTION 'blocked user liked';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN
    INSERT INTO public.drink_comments (drink_log_id, user_id, content) VALUES ('22000000-0000-0000-0000-000000000001', (SELECT erin FROM ids), 'hi');
    RAISE EXCEPTION 'blocked user commented';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
-- carol doesn't follow alice, so can't see (or like) her drinks.
SELECT pg_temp.act((SELECT carol FROM ids));
DO $$ BEGIN
  BEGIN
    INSERT INTO public.drink_likes (drink_log_id, user_id) VALUES ('22000000-0000-0000-0000-000000000001', (SELECT carol FROM ids));
    RAISE EXCEPTION 'stranger liked a drink they cannot see';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
-- A follower and a night-out member can.
SELECT pg_temp.act((SELECT bob FROM ids));
INSERT INTO public.drink_likes (drink_log_id, user_id) VALUES ('22000000-0000-0000-0000-000000000001', (SELECT bob FROM ids));
INSERT INTO public.drink_comments (drink_log_id, user_id, content) VALUES ('22000000-0000-0000-0000-000000000001', (SELECT bob FROM ids), 'cheers');
SELECT pg_temp.act((SELECT frank FROM ids));
INSERT INTO public.drink_likes (drink_log_id, user_id) VALUES ('22000000-0000-0000-0000-000000000002', (SELECT frank FROM ids));
SELECT pg_temp.act((SELECT bob FROM ids));
DO $$ BEGIN
  BEGIN
    INSERT INTO public.drink_likes (drink_log_id, user_id) VALUES ('22000000-0000-0000-0000-000000000002', (SELECT carol FROM ids));
    RAISE EXCEPTION 'liked as someone else';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;

SELECT 'all privacy tests passed' AS result;
