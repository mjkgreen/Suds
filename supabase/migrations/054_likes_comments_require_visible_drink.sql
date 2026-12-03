-- Likes and comments: only on drinks you can see, and never across a block.
--
-- The old checks looked up the drink's owner with a subquery that runs under
-- the liker's own row-level security. When the liker can't see the drink
-- (a stranger, or someone the owner blocked) the lookup found no row, so
-- is_blocked(me, NULL) was false and the insert went through: a blocked user
-- holding an old drink id could still like or comment on it, and the owner
-- got notified. Found by supabase/tests/privacy.test.sql.
--
-- Requiring the drink to be visible (EXISTS under RLS) fixes both cases, and
-- the block check then sees the real owner.

ALTER POLICY "likes_insert" ON public.drink_likes
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.drink_logs dl
      WHERE dl.id = drink_likes.drink_log_id
        AND NOT public.is_blocked((SELECT auth.uid()), dl.user_id)
    )
  );

ALTER POLICY "comments_insert" ON public.drink_comments
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.drink_logs dl
      WHERE dl.id = drink_comments.drink_log_id
        AND NOT public.is_blocked((SELECT auth.uid()), dl.user_id)
    )
  );
