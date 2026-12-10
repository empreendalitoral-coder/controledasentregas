DROP POLICY IF EXISTS "Feed ver posts" ON public.feed_posts;
CREATE POLICY "Feed ver posts" ON public.feed_posts FOR SELECT TO authenticated
USING (private.is_admin_ativo((select auth.uid())) OR (private.community_has_access((select auth.uid())) AND (
  author_id = (select auth.uid())
  OR (removed_at IS NULL AND NOT EXISTS (SELECT 1 FROM public.community_blocks b WHERE b.blocker_id = (select auth.uid()) AND b.blocked_id = feed_posts.author_id))
)));

DROP POLICY IF EXISTS "Feed ve fotos" ON storage.objects;
CREATE POLICY "Feed ve fotos" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'feed-photos' AND (
  private.is_admin_ativo((select auth.uid()))
  OR (private.community_has_access((select auth.uid())) AND (
    (storage.foldername(name))[1] = (select auth.uid())::text
    OR EXISTS (SELECT 1 FROM public.feed_posts p WHERE p.image_path = objects.name AND p.removed_at IS NULL)
  ))
));