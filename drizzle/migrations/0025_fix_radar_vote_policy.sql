CREATE OR REPLACE FUNCTION public.radar_alerta_ativo(_alerta uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.radar_alertas a
    WHERE a.id = _alerta AND a.expires_at > now()
  );
$$;

REVOKE EXECUTE ON FUNCTION public.radar_alerta_ativo(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.radar_alerta_ativo(uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS "Votar" ON public.radar_confirmacoes;
CREATE POLICY "Votar" ON public.radar_confirmacoes
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()) AND public.radar_alerta_ativo(alerta_id));

DROP POLICY IF EXISTS "Mudar voto" ON public.radar_confirmacoes;
CREATE POLICY "Mudar voto" ON public.radar_confirmacoes
  FOR UPDATE TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()) AND public.radar_alerta_ativo(alerta_id));