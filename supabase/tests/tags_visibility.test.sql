-- People tagged or @mentioned in a drink can see that drink, and only that one
-- (057). Run with supabase/tests/run.sh.
\set ON_ERROR_STOP 1
SET client_min_messages = warning;

-- tom: public, posts.  pia: tagged by tom, doesn't follow him.  jo: mentioned.
-- cy: stranger.  bea: tagged, but blocked by tom.  pax: private, tags pia.
INSERT INTO auth.users (id, email, raw_user_meta_data) VALUES
 ('30000000-0000-0000-0000-00000000000a','tom@x','{"username":"tom"}'),
 ('30000000-0000-0000-0000-00000000000b','pia@x','{"username":"pia"}'),
 ('30000000-0000-0000-0000-00000000000c','jo@x','{"username":"Jo_R"}'),
 ('30000000-0000-0000-0000-00000000000d','cy@x','{"username":"cy"}'),
 ('30000000-0000-0000-0000-00000000000e','bea@x','{"username":"bea"}'),
 ('30000000-0000-0000-0000-00000000000f','pax@x','{"username":"pax"}');
UPDATE public.profiles SET onboarded = true WHERE id::text LIKE '30000000-%';
UPDATE public.profiles SET is_private = true WHERE username = 'pax';

CREATE TEMP TABLE ids AS SELECT
 '30000000-0000-0000-0000-00000000000a'::uuid tom, '30000000-0000-0000-0000-00000000000b'::uuid pia,
 '30000000-0000-0000-0000-00000000000c'::uuid jo,  '30000000-0000-0000-0000-00000000000d'::uuid cy,
 '30000000-0000-0000-0000-00000000000e'::uuid bea, '30000000-0000-0000-0000-00000000000f'::uuid pax;
GRANT SELECT ON ids TO anon, authenticated;

-- tom: a tagged drink (pia, bea), a drink mentioning @jo_r (case differs),
-- and a plain drink.  pax (private): a drink tagging pia.
INSERT INTO public.drink_logs (id, user_id, drink_type, quantity, notes)
 SELECT '32000000-0000-0000-0000-000000000001'::uuid, tom, 'cocktail', 1, 'birthday!' FROM ids UNION ALL
 SELECT '32000000-0000-0000-0000-000000000002', tom, 'beer', 1, 'get here @jo_r' FROM ids UNION ALL
 SELECT '32000000-0000-0000-0000-000000000003', tom, 'wine', 1, 'email me at jo_r@x.com' FROM ids UNION ALL
 SELECT '32000000-0000-0000-0000-000000000004', pax, 'beer', 1, NULL FROM ids;
INSERT INTO public.drink_tags (drink_log_id, user_id)
 SELECT '32000000-0000-0000-0000-000000000001'::uuid, pia FROM ids UNION ALL
 SELECT '32000000-0000-0000-0000-000000000001', bea FROM ids UNION ALL
 SELECT '32000000-0000-0000-0000-000000000004', pia FROM ids;
INSERT INTO public.user_blocks (blocker_id, blocked_id) SELECT tom, bea FROM ids;

CREATE FUNCTION pg_temp.act(u uuid) RETURNS void LANGUAGE sql AS $$
  SELECT set_config('request.jwt.claim.sub', coalesce(u::text, ''), false) $$;
CREATE FUNCTION pg_temp.seen() RETURNS text LANGUAGE sql AS $$
  SELECT coalesce(string_agg(right(id::text, 1), ',' ORDER BY id), '') FROM public.drink_logs WHERE id::text LIKE '32000000-%' $$;

SET ROLE authenticated;
SELECT pg_temp.act((SELECT pia FROM ids));
DO $$ BEGIN ASSERT pg_temp.seen() = '1,4', format('tagged user sees the drinks she is tagged in, nothing else (saw %s)', pg_temp.seen()); END $$;
SELECT pg_temp.act((SELECT jo FROM ids));
DO $$ BEGIN ASSERT pg_temp.seen() = '2', format('mentioned user sees that drink only; an email address is not a mention (saw %s)', pg_temp.seen()); END $$;
SELECT pg_temp.act((SELECT cy FROM ids));
DO $$ BEGIN ASSERT pg_temp.seen() = '', format('stranger still sees nothing (saw %s)', pg_temp.seen()); END $$;
SELECT pg_temp.act((SELECT bea FROM ids));
DO $$ BEGIN ASSERT pg_temp.seen() = '', format('a block beats a tag (saw %s)', pg_temp.seen()); END $$;

-- The tagged user can now take herself off the tag.
SELECT pg_temp.act((SELECT pia FROM ids));
DELETE FROM public.drink_tags WHERE drink_log_id = '32000000-0000-0000-0000-000000000001' AND user_id = (SELECT pia FROM ids);
DO $$ BEGIN ASSERT pg_temp.seen() = '4', format('after removing her tag she no longer sees the drink (saw %s)', pg_temp.seen()); END $$;
RESET ROLE;

SET ROLE anon; SELECT pg_temp.act(NULL);
DO $$ BEGIN ASSERT pg_temp.seen() = '', 'signed out sees nothing'; END $$;
RESET ROLE;

SELECT 'tags_visibility: passed' AS result;
