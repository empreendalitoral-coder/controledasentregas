CREATE TABLE public.radar_alertas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  estado text NOT NULL,
  tipo text NOT NULL,
  descricao text,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT now() + interval '3 hours'
);
GRANT SELECT, INSERT, DELETE ON public.radar_alertas TO authenticated;
GRANT ALL ON public.radar_alertas TO service_role;
ALTER TABLE public.radar_alertas ENABLE ROW LEVEL SECURITY;
CREATE INDEX radar_alertas_estado_idx ON public.radar_alertas (estado, created_at DESC);
CREATE INDEX radar_alertas_author_idx ON public.radar_alertas (author_id, created_at DESC);
CREATE POLICY "Autor cria alerta" ON public.radar_alertas FOR INSERT TO authenticated WITH CHECK (author_id = (select auth.uid()));
CREATE POLICY "Autor apaga alerta" ON public.radar_alertas FOR DELETE TO authenticated USING (author_id = (select auth.uid()));

CREATE TABLE public.radar_confirmacoes (
  alerta_id uuid NOT NULL REFERENCES public.radar_alertas(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  voto text NOT NULL CHECK (voto IN ('ainda','liberou')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (alerta_id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.radar_confirmacoes TO authenticated;
GRANT ALL ON public.radar_confirmacoes TO service_role;
ALTER TABLE public.radar_confirmacoes ENABLE ROW LEVEL SECURITY;
CREATE INDEX radar_conf_user_idx ON public.radar_confirmacoes (user_id);
CREATE POLICY "Ver próprios votos" ON public.radar_confirmacoes FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Votar" ON public.radar_confirmacoes FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND EXISTS (SELECT 1 FROM public.radar_alertas a WHERE a.id = alerta_id AND a.expires_at > now()));
CREATE POLICY "Mudar voto" ON public.radar_confirmacoes FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Remover voto" ON public.radar_confirmacoes FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.prepare_radar_alerta()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _norm text;
BEGIN
  IF auth.uid() IS NULL OR NEW.author_id <> auth.uid() THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  IF NEW.estado NOT IN ('AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO') THEN RAISE EXCEPTION 'Estado inválido'; END IF;
  IF NEW.tipo NOT IN ('galpao','chuva','transito','atencao','fiscalizacao') THEN RAISE EXCEPTION 'Tipo de alerta inválido'; END IF;
  NEW.descricao := NULLIF(left(btrim(regexp_replace(coalesce(NEW.descricao,''), '[[:space:]]+', ' ', 'g')), 120), '');
  _norm := lower(coalesce(NEW.descricao,''));
  IF _norm ~ '(https?:|www\.|wa\.me|t\.me|\.com|\.app|\.br)' THEN RAISE EXCEPTION 'Links não são permitidos no Radar'; END IF;
  IF EXISTS (SELECT 1 FROM public.radar_alertas WHERE author_id = auth.uid() AND created_at > now() - interval '2 minutes') THEN
    RAISE EXCEPTION 'Aguarde 2 minutos para enviar outro alerta';
  END IF;
  NEW.created_at := now();
  NEW.expires_at := now() + interval '3 hours';
  RETURN NEW;
END $$;
CREATE TRIGGER radar_alertas_prepare BEFORE INSERT ON public.radar_alertas FOR EACH ROW EXECUTE FUNCTION public.prepare_radar_alerta();

CREATE OR REPLACE FUNCTION public.get_radar_alertas(_estado text)
RETURNS TABLE(id uuid, tipo text, descricao text, autor text, created_at timestamptz, expires_at timestamptz, ainda integer, liberou integer, meu_voto text, is_own boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT a.id, a.tipo, a.descricao,
    coalesce(nullif(split_part(btrim(p.nome),' ',1),''),'Motorista'),
    a.created_at, a.expires_at,
    (SELECT count(*) FROM radar_confirmacoes c WHERE c.alerta_id=a.id AND c.voto='ainda')::int,
    (SELECT count(*) FROM radar_confirmacoes c WHERE c.alerta_id=a.id AND c.voto='liberou')::int,
    (SELECT c.voto FROM radar_confirmacoes c WHERE c.alerta_id=a.id AND c.user_id=auth.uid()),
    a.author_id = auth.uid()
  FROM radar_alertas a LEFT JOIN profiles p ON p.id=a.author_id
  WHERE auth.uid() IS NOT NULL AND a.estado=_estado AND a.expires_at > now()
  ORDER BY a.created_at DESC LIMIT 50;
$$;
REVOKE EXECUTE ON FUNCTION public.get_radar_alertas(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_radar_alertas(text) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.prepare_radar_alerta() FROM public, anon, authenticated;