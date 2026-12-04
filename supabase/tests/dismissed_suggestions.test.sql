-- Dismissed suggestions (056): RLS, place normalization, and popular_places
-- skipping dismissed places. Run with supabase/tests/run.sh.
\set ON_ERROR_STOP 1
SET client_min_messages = warning;
INSERT INTO auth.users (id, email, raw_user_meta_data) VALUES
 ('00000000-0000-0000-0000-0000000000a1','me@x','{"username":"me"}'),
 ('00000000-0000-0000-0000-0000000000a2','pal@x','{"username":"pal"}'),
 ('00000000-0000-0000-0000-0000000000a3','other@x','{"username":"other"}');
UPDATE public.profiles SET onboarded = true;

CREATE TEMP TABLE ids AS SELECT
 '00000000-0000-0000-0000-0000000000a1'::uuid me,
 '00000000-0000-0000-0000-0000000000a2'::uuid pal,
 '00000000-0000-0000-0000-0000000000a3'::uuid other;
GRANT SELECT ON ids TO authenticated;

INSERT INTO public.follows (follower_id, following_id) SELECT me, pal FROM ids;
INSERT INTO public.drink_logs (user_id, drink_type, quantity, location_name, location_lat, location_lng)
 SELECT pal, 'beer', 2, 'The Dog & Duck', 1, 1 FROM ids UNION ALL
 SELECT pal, 'beer', 1, 'Corner Pub', 1, 1 FROM ids;

CREATE FUNCTION pg_temp.act(u uuid) RETURNS void LANGUAGE sql AS $$
  SELECT set_config('request.jwt.claim.sub', coalesce(u::text, ''), false) $$;

SET ROLE authenticated;
SELECT pg_temp.act((SELECT me FROM ids));
DO $$ BEGIN ASSERT (SELECT count(*) FROM public.popular_places(30, 6)) = 2, 'both places before dismissing'; END $$;

-- Dismiss a person and a place (spelled differently from the log).
INSERT INTO public.dismissed_suggestions (kind, target) SELECT 'user', other::text FROM ids;
INSERT INTO public.dismissed_suggestions (kind, target) VALUES ('place', '  the dog and DUCK ');
DO $$ BEGIN
  ASSERT (SELECT target FROM public.dismissed_suggestions WHERE kind = 'place') = 'the dog and duck', 'place normalized';
  ASSERT (SELECT array_agg(place_name) FROM public.popular_places(30, 6)) = ARRAY['Corner Pub'], 'dismissed place hidden';
END $$;

-- Can't dismiss on someone else's behalf.
DO $$ BEGIN
  BEGIN INSERT INTO public.dismissed_suggestions (user_id, kind, target) SELECT pal, 'place', 'x y' FROM ids;
    RAISE EXCEPTION 'insert for another user allowed';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;

-- Other users neither see my dismissals nor are affected by them.
SELECT pg_temp.act((SELECT pal FROM ids));
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM public.dismissed_suggestions) = 0, 'others cannot read my dismissals';
  ASSERT (SELECT count(*) FROM public.popular_places(30, 6)) = 2, 'others still see both places';
END $$;

-- Undo.
SELECT pg_temp.act((SELECT me FROM ids));
DELETE FROM public.dismissed_suggestions WHERE kind = 'place';
DO $$ BEGIN ASSERT (SELECT count(*) FROM public.popular_places(30, 6)) = 2, 'undo restores place'; END $$;
RESET ROLE;

SELECT 'dismissed_suggestions tests passed';
