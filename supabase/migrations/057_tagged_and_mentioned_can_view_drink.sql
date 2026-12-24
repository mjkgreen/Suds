-- People tagged or @mentioned in a drink can see that drink.
--
-- Tagging or mentioning someone notifies them ("Tomás tagged you in a drink"),
-- but drink_logs was readable only by the owner, their followers and members
-- of the same night out. Someone tagged by a person they don't follow got the
-- notification, opened it, and the drink page never loaded. They also
-- couldn't remove the tag, because the "Remove me" control lives on that
-- page. Found in tester round 3 (docs/tester-rounds/round-3.md).
--
-- The owner chose to tag or mention them, so they may see that one drink
-- (and, through the existing "drink must be visible" checks, its likes and
-- comments). Nothing else of the owner's becomes visible. A block either way
-- still hides it: blocking removes follows, but not tags or old mentions, so
-- the check tests is_blocked itself.
--
-- SECURITY DEFINER so the check can read drink_tags and drink_logs without
-- recursing through their own policies (drink_tags_select reads drink_logs).

CREATE OR REPLACE FUNCTION public.is_tagged_or_mentioned_in_drink(p_drink_log_id uuid, p_viewer uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.drink_logs dl
    WHERE dl.id = p_drink_log_id
      AND p_viewer IS NOT NULL
      AND NOT public.is_blocked(p_viewer, dl.user_id)
      AND (
        EXISTS (
          SELECT 1 FROM public.drink_tags t
          WHERE t.drink_log_id = dl.id AND t.user_id = p_viewer
        )
        OR (
          dl.notes LIKE '%@%'
          AND (SELECT lower(username) FROM public.profiles WHERE id = p_viewer)
              IN (SELECT public.extract_mentions(dl.notes))
        )
      )
  );
$$;

REVOKE ALL ON FUNCTION public.is_tagged_or_mentioned_in_drink(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_tagged_or_mentioned_in_drink(uuid, uuid) TO authenticated;

-- Same as 044's version, plus the last line.
ALTER POLICY "Drink logs visible to self, followers and session members" ON public.drink_logs
  USING ((((user_id = (SELECT auth.uid())) OR (user_id IN ( SELECT follows.following_id
   FROM public.follows
  WHERE (follows.follower_id = (SELECT auth.uid())))))) OR (((session_id IS NOT NULL) AND (session_id IN ( SELECT sm.session_id
   FROM public.session_members sm
  WHERE (sm.user_id = (SELECT auth.uid()))))))
   OR public.is_tagged_or_mentioned_in_drink(id, (SELECT auth.uid())));

ALTER POLICY "Drink logs visible to self, followers and session members" ON public.drink_logs
  RENAME TO "Drink logs visible to owner, followers, members, tagged";
