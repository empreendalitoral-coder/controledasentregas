CREATE OR REPLACE FUNCTION public.guard_community_suspension()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF (NEW.suspended_until IS DISTINCT FROM OLD.suspended_until OR NEW.suspended_reason IS DISTINCT FROM OLD.suspended_reason)
     AND auth.uid() IS NOT NULL AND NOT private.is_admin_ativo(auth.uid()) THEN
    RAISE EXCEPTION 'Somente administradores podem alterar suspensões' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.guard_community_suspension() FROM public, anon, authenticated;
DROP TRIGGER IF EXISTS guard_community_suspension ON public.community_members;
CREATE TRIGGER guard_community_suspension BEFORE UPDATE ON public.community_members
FOR EACH ROW EXECUTE FUNCTION public.guard_community_suspension();