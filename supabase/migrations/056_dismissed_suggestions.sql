-- ============================================================
-- DISMISSED SUGGESTIONS
-- Lets a user hide a suggested person ("Suggested people" /
-- "People to follow") or a suggested place ("Popular with your
-- friends") so it stops being recommended to them. Stored
-- server-side so it sticks across devices and reinstalls.
--
-- kind = 'user'  → target is the profile id (as text).
-- kind = 'place' → target is the place name, normalized with
--                  normalize_drink_label (a trigger does it), the same
--                  key popular_places groups by.
-- ============================================================

CREATE TABLE public.dismissed_suggestions (
  user_id    uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  kind       text NOT NULL CHECK (kind IN ('user', 'place')),
  target     text NOT NULL CHECK (char_length(target) BETWEEN 1 AND 200),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, kind, target)
);

ALTER TABLE public.dismissed_suggestions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "dismissed_suggestions_select" ON public.dismissed_suggestions
  FOR SELECT USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "dismissed_suggestions_insert" ON public.dismissed_suggestions
  FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "dismissed_suggestions_delete" ON public.dismissed_suggestions
  FOR DELETE USING ((SELECT auth.uid()) = user_id);

GRANT SELECT, INSERT, DELETE ON public.dismissed_suggestions TO authenticated;

CREATE OR REPLACE FUNCTION public.normalize_dismissed_suggestion()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.kind = 'place' THEN
    NEW.target := public.normalize_drink_label(NEW.target);
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER dismissed_suggestions_normalize
  BEFORE INSERT ON public.dismissed_suggestions
  FOR EACH ROW EXECUTE FUNCTION public.normalize_dismissed_suggestion();

-- ── popular_places: skip places the viewer dismissed ─────────
-- Otherwise identical to 052.
CREATE OR REPLACE FUNCTION public.popular_places(p_days int DEFAULT 30, p_limit int DEFAULT 6)
RETURNS TABLE (
  place_name     text,
  drink_count    numeric,
  people_count   bigint,
  last_logged_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH circle AS (
    SELECT (SELECT auth.uid()) AS user_id
    UNION
    SELECT f.following_id
      FROM public.follows f
     WHERE f.follower_id = (SELECT auth.uid())
       AND NOT public.is_blocked((SELECT auth.uid()), f.following_id)
  ),
  dismissed AS (
    SELECT ds.target
      FROM public.dismissed_suggestions ds
     WHERE ds.user_id = (SELECT auth.uid())
       AND ds.kind = 'place'
  )
  SELECT mode() WITHIN GROUP (ORDER BY btrim(dl.location_name)),
         sum(dl.quantity),
         count(DISTINCT dl.user_id),
         max(dl.logged_at)
    FROM public.drink_logs dl
   WHERE dl.user_id IN (SELECT user_id FROM circle)
     AND dl.logged_at > now() - make_interval(days => LEAST(GREATEST(p_days, 1), 365))
     AND public.is_searchable_place(dl.location_name, dl.location_lat)
     AND public.normalize_drink_label(dl.location_name) NOT IN (SELECT target FROM dismissed)
   GROUP BY public.normalize_drink_label(dl.location_name)
   ORDER BY count(DISTINCT dl.user_id) DESC, sum(dl.quantity) DESC, max(dl.logged_at) DESC
   LIMIT LEAST(GREATEST(p_limit, 1), 20);
$$;
