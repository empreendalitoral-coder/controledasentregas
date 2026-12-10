CREATE OR REPLACE FUNCTION private.community_not_suspended(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT private.is_admin_ativo(_user_id) OR NOT EXISTS (
    SELECT 1 FROM public.community_members cm
    WHERE cm.user_id = _user_id AND cm.suspended_until IS NOT NULL AND cm.suspended_until > now()
  );
$$;
REVOKE EXECUTE ON FUNCTION private.community_not_suspended(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION private.community_not_suspended(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.get_community_messages()
 RETURNS TABLE(id uuid, author_name text, author_photo text, content text, reply_to uuid, reply_author_name text, reply_preview text, removed_at timestamp with time zone, created_at timestamp with time zone, is_own boolean, is_anonymous boolean, image_path text)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  RETURN QUERY SELECT * FROM public.get_community_messages('BR'::text);
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_community_messages(_room text)
 RETURNS TABLE(id uuid, author_name text, author_photo text, content text, reply_to uuid, reply_author_name text, reply_preview text, removed_at timestamp with time zone, created_at timestamp with time zone, is_own boolean, is_anonymous boolean, image_path text)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR NOT private.community_has_access(auth.uid()) THEN
    RAISE EXCEPTION 'Acesso à Comunidade não autorizado';
  END IF;
  IF NOT private.community_not_suspended(auth.uid()) THEN
    RAISE EXCEPTION 'Sua participação na Comunidade está suspensa temporariamente';
  END IF;
  RETURN QUERY
  SELECT * FROM (
    SELECT m.id, m.author_name, m.author_photo, m.content, m.reply_to, m.reply_author_name,
      m.reply_preview, m.removed_at, m.created_at, m.author_id = auth.uid(), m.is_anonymous,
      CASE WHEN m.removed_at IS NULL THEN m.image_path ELSE NULL END
    FROM public.community_messages m
    WHERE m.room = coalesce(_room, 'BR')
      AND NOT EXISTS (SELECT 1 FROM public.community_blocks b WHERE b.blocker_id = auth.uid() AND b.blocked_id = m.author_id)
    ORDER BY m.created_at DESC
    LIMIT 200
  ) t ORDER BY t.created_at ASC;
END;
$function$;

DROP POLICY IF EXISTS "Comunidade ve fotos visiveis" ON storage.objects;
CREATE POLICY "Comunidade ve fotos visiveis" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'community-photos' AND (
  private.is_admin_ativo((select auth.uid()))
  OR (
    private.community_has_access((select auth.uid()))
    AND private.community_not_suspended((select auth.uid()))
    AND (
      (storage.foldername(name))[1] = (select auth.uid())::text
      OR EXISTS (
        SELECT 1 FROM public.community_messages m
        WHERE m.image_path = objects.name AND m.removed_at IS NULL
          AND NOT EXISTS (SELECT 1 FROM public.community_blocks b WHERE b.blocker_id = (select auth.uid()) AND b.blocked_id = m.author_id)
      )
    )
  )
));

CREATE OR REPLACE FUNCTION public.guard_community_suspension()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT private.is_admin_ativo(auth.uid()) THEN
    IF TG_OP = 'INSERT' THEN
      NEW.suspended_until := NULL;
      NEW.suspended_reason := NULL;
      IF NEW.rules_accepted_at IS NOT NULL THEN NEW.rules_accepted_at := now(); END IF;
    ELSE
      IF NEW.suspended_until IS DISTINCT FROM OLD.suspended_until OR NEW.suspended_reason IS DISTINCT FROM OLD.suspended_reason THEN
        RAISE EXCEPTION 'Somente administradores podem alterar suspensões' USING ERRCODE = '42501';
      END IF;
      IF NEW.rules_accepted_at IS DISTINCT FROM OLD.rules_accepted_at THEN
        NEW.rules_accepted_at := CASE WHEN OLD.rules_accepted_at IS NOT NULL THEN OLD.rules_accepted_at
                                      WHEN NEW.rules_accepted_at IS NULL THEN NULL ELSE now() END;
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END $function$;

DROP TRIGGER IF EXISTS guard_community_suspension_insert ON public.community_members;
CREATE TRIGGER guard_community_suspension_insert BEFORE INSERT ON public.community_members
FOR EACH ROW EXECUTE FUNCTION public.guard_community_suspension();

DELETE FROM private.cron_tokens WHERE nome = 'hooks';