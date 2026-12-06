CREATE OR REPLACE FUNCTION public.apagar_radar_alerta(_alerta uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM public.radar_alertas
  WHERE id = _alerta AND author_id = auth.uid();
$$;

REVOKE EXECUTE ON FUNCTION public.apagar_radar_alerta(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.apagar_radar_alerta(uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS "diag_delete_all" ON public.radar_alertas;
DROP FUNCTION IF EXISTS public.radar_diag();
DROP FUNCTION IF EXISTS public.radar_diag3();
DROP FUNCTION IF EXISTS public.radar_diag4();