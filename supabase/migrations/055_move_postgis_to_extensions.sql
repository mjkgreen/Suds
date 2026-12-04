-- Move PostGIS out of the public schema.
--
-- Fixes two Supabase Security Advisor findings:
--   • "RLS Disabled in Public" on public.spatial_ref_sys (an ERROR): PostGIS's
--     reference table sat in the API-exposed public schema. 043 tried to turn
--     RLS on, but on Supabase that table belongs to supabase_admin, so it
--     couldn't.
--   • "Extension in Public" for postgis.
-- In the extensions schema, which the API doesn't expose, neither applies.
--
-- PostGIS can't be moved with ALTER EXTENSION ... SET SCHEMA (it isn't
-- relocatable since 2.3), so per Supabase's PostGIS docs it's dropped and
-- recreated. Its only use here is drink_logs.location_geom (a point computed
-- from location_lat/location_lng by a trigger; nothing reads it yet), so that
-- column, its index and trigger are dropped first and rebuilt afterwards from
-- lat/lng. No data is lost: lat/lng are the source of truth.
--
-- Run it as one script (the Supabase SQL editor runs it in one transaction,
-- so a failure rolls everything back).

-- 043's read policy on spatial_ref_sys, where it could be created (not on
-- Supabase, which is fine: then there's nothing to drop).
DO $$
BEGIN
  DROP POLICY IF EXISTS "spatial_ref_sys is readable" ON public.spatial_ref_sys;
EXCEPTION WHEN insufficient_privilege OR undefined_table THEN NULL;
END $$;

DROP TRIGGER IF EXISTS drink_logs_set_geom ON public.drink_logs;
DROP INDEX IF EXISTS public.idx_drink_logs_geom;
ALTER TABLE public.drink_logs DROP COLUMN IF EXISTS location_geom;

-- No CASCADE: if anything else still uses PostGIS, stop here rather than
-- silently dropping it.
DROP EXTENSION IF EXISTS postgis;
CREATE EXTENSION postgis WITH SCHEMA extensions;

ALTER TABLE public.drink_logs ADD COLUMN location_geom extensions.geography(Point, 4326);

-- Backfill before the trigger exists. drink_logs' other UPDATE triggers only
-- fire on media/photo/notes changes, so this touches nothing else.
UPDATE public.drink_logs
SET location_geom = extensions.ST_SetSRID(extensions.ST_MakePoint(location_lng, location_lat), 4326)::extensions.geography
WHERE location_lat IS NOT NULL AND location_lng IS NOT NULL;

CREATE INDEX idx_drink_logs_geom ON public.drink_logs USING gist (location_geom);

-- Same as before, plus: a fixed search_path (another advisor warning) and
-- clearing the point when a location is removed (it used to keep the old one).
CREATE OR REPLACE FUNCTION public.set_location_geom()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.location_lat IS NOT NULL AND NEW.location_lng IS NOT NULL THEN
    NEW.location_geom := extensions.ST_SetSRID(
      extensions.ST_MakePoint(NEW.location_lng, NEW.location_lat), 4326
    )::extensions.geography;
  ELSE
    NEW.location_geom := NULL;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER drink_logs_set_geom
  BEFORE INSERT OR UPDATE ON public.drink_logs
  FOR EACH ROW EXECUTE FUNCTION public.set_location_geom();
