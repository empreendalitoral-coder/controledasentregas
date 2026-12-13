CREATE POLICY "Feed suspension posts" ON public.feed_posts AS RESTRICTIVE FOR SELECT TO authenticated
USING ((select private.community_not_suspended((select auth.uid()))));
CREATE POLICY "Feed suspension comments" ON public.feed_comments AS RESTRICTIVE FOR SELECT TO authenticated
USING ((select private.community_not_suspended((select auth.uid()))));
CREATE POLICY "Feed suspension likes read" ON public.feed_likes AS RESTRICTIVE FOR SELECT TO authenticated
USING ((select private.community_not_suspended((select auth.uid()))));
CREATE POLICY "Feed suspension likes insert" ON public.feed_likes AS RESTRICTIVE FOR INSERT TO authenticated
WITH CHECK ((select private.community_not_suspended((select auth.uid()))));
CREATE POLICY "Feed suspension photos" ON storage.objects AS RESTRICTIVE FOR SELECT TO authenticated
USING (bucket_id <> 'feed-photos' OR (select private.community_not_suspended((select auth.uid()))));