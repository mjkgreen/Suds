-- PostGIS lives in the extensions schema, not the API-exposed public schema
-- (055), and drink locations still get their point. Run with run.sh.
\set ON_ERROR_STOP 1
SET client_min_messages = warning;

DO $$ BEGIN
  ASSERT (SELECT extnamespace::regnamespace::text FROM pg_extension WHERE extname = 'postgis') = 'extensions',
    'postgis is in the extensions schema';
  ASSERT to_regclass('public.spatial_ref_sys') IS NULL, 'no spatial_ref_sys in public';
  ASSERT to_regclass('extensions.spatial_ref_sys') IS NOT NULL, 'spatial_ref_sys in extensions';
  ASSERT NOT EXISTS (
    SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname ILIKE 'st\_%'
  ), 'no PostGIS functions left in public';
END $$;

INSERT INTO auth.users (id, email, raw_user_meta_data) VALUES
 ('30000000-0000-0000-0000-00000000000a', 'geo@x', '{"username":"geo"}');
CREATE FUNCTION pg_temp.act(u uuid) RETURNS void LANGUAGE sql AS $$
  SELECT set_config('request.jwt.claim.sub', coalesce(u::text, ''), false) $$;

-- As a signed-in user, the way the app logs drinks.
SET ROLE authenticated;
SELECT pg_temp.act('30000000-0000-0000-0000-00000000000a');
INSERT INTO public.drink_logs (id, user_id, drink_type, quantity, location_lat, location_lng)
VALUES ('31000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-00000000000a', 'beer', 1, 51.5074, -0.1278);
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT round(extensions.ST_Y(location_geom::extensions.geometry)::numeric, 4) FROM public.drink_logs
          WHERE id = '31000000-0000-0000-0000-000000000001') = 51.5074, 'point set from lat/lng';
END $$;

SET ROLE authenticated;
SELECT pg_temp.act('30000000-0000-0000-0000-00000000000a');
UPDATE public.drink_logs SET location_lat = 48.8566, location_lng = 2.3522 WHERE id = '31000000-0000-0000-0000-000000000001';
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT round(extensions.ST_X(location_geom::extensions.geometry)::numeric, 4) FROM public.drink_logs
          WHERE id = '31000000-0000-0000-0000-000000000001') = 2.3522, 'point follows a moved location';
END $$;

SET ROLE authenticated;
SELECT pg_temp.act('30000000-0000-0000-0000-00000000000a');
UPDATE public.drink_logs SET location_lat = NULL, location_lng = NULL WHERE id = '31000000-0000-0000-0000-000000000001';
RESET ROLE;
DO $$ BEGIN
  ASSERT (SELECT location_geom FROM public.drink_logs WHERE id = '31000000-0000-0000-0000-000000000001') IS NULL,
    'point cleared when the location is removed';
END $$;

SELECT 'all postgis tests passed' AS result;
