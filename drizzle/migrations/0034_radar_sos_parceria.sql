CREATE TABLE public.radar_sos (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  tipo text NOT NULL CHECK (tipo IN ('pneu','bateria','combustivel','atolado','ferramenta','outro')),
  detalhe text CHECK (detalhe IS NULL OR char_length(detalhe) <= 60),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT now() + interval '2 hours'
);
CREATE INDEX radar_sos_expires_idx ON public.radar_sos (expires_at);
GRANT ALL ON public.radar_sos TO service_role;
ALTER TABLE public.radar_sos ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.radar_sos_ajudas (
  sos_user_id uuid NOT NULL REFERENCES public.radar_sos(user_id) ON DELETE CASCADE,
  helper_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (sos_user_id, helper_id)
);
CREATE INDEX radar_sos_ajudas_helper_idx ON public.radar_sos_ajudas (helper_id);
GRANT ALL ON public.radar_sos_ajudas TO service_role;
ALTER TABLE public.radar_sos_ajudas ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.pedir_sos(_tipo text, _detalhe text)
RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _d text := nullif(btrim(_detalhe), ''); _exp timestamptz := now() + interval '2 hours';
BEGIN
  IF _uid IS NULL OR NOT private.community_has_access(_uid) OR NOT private.community_not_suspended(_uid) THEN
    RAISE EXCEPTION 'Acesso não permitido';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.radar_checkins c WHERE c.user_id = _uid AND c.expires_at > now()) THEN
    RAISE EXCEPTION 'Faça check-in antes de pedir apoio';
  END IF;
  IF _tipo NOT IN ('pneu','bateria','combustivel','atolado','ferramenta','outro') THEN
    RAISE EXCEPTION 'Tipo inválido';
  END IF;
  IF _d IS NOT NULL AND (char_length(_d) > 60 OR _d ~* '(https?://|www\.)') THEN
    RAISE EXCEPTION 'Detalhe inválido';
  END IF;
  DELETE FROM public.radar_sos WHERE user_id = _uid;
  INSERT INTO public.radar_sos (user_id, tipo, detalhe, created_at, expires_at) VALUES (_uid, _tipo, _d, now(), _exp);
  RETURN _exp;
END $$;

CREATE OR REPLACE FUNCTION public.encerrar_sos()
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  DELETE FROM public.radar_sos WHERE user_id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.get_radar_sos()
RETURNS TABLE(id text, nome text, foto text, bairro text, tipo text, detalhe text, distancia_km numeric, direcao integer, minutos integer, ajudantes integer, vou_ajudar boolean, is_own boolean)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _me public.radar_checkins;
BEGIN
  IF _uid IS NULL OR NOT private.community_has_access(_uid) OR NOT private.community_not_suspended(_uid) THEN
    RAISE EXCEPTION 'Acesso não permitido';
  END IF;
  SELECT * INTO _me FROM public.radar_checkins c WHERE c.user_id = _uid AND c.expires_at > now();
  IF NOT FOUND THEN RETURN; END IF;
  RETURN QUERY
  WITH d AS (
    SELECT s.*, c.bairro AS cb, p.nome AS pnome, p.foto AS pfoto,
      6371 * 2 * asin(sqrt(power(sin(radians((c.lat - _me.lat)::float8) / 2), 2)
        + cos(radians(_me.lat::float8)) * cos(radians(c.lat::float8)) * power(sin(radians((c.lng - _me.lng)::float8) / 2), 2))) AS km,
      degrees(atan2((c.lng - _me.lng)::float8 * cos(radians(_me.lat::float8)), (c.lat - _me.lat)::float8)) AS brg
    FROM public.radar_sos s
    JOIN public.radar_checkins c ON c.user_id = s.user_id AND c.expires_at > now()
    JOIN public.profiles p ON p.id = s.user_id
    WHERE s.expires_at > now() AND p.excluida_em IS NULL
      AND (s.user_id = _uid OR (private.community_has_access(s.user_id) AND private.community_not_suspended(s.user_id)))
      AND NOT EXISTS (SELECT 1 FROM public.community_blocks b WHERE (b.blocker_id = _uid AND b.blocked_id = s.user_id) OR (b.blocker_id = s.user_id AND b.blocked_id = _uid))
  )
  SELECT md5(d.user_id::text || d.created_at::text), split_part(btrim(coalesce(d.pnome, 'Parceiro')), ' ', 1), d.pfoto, d.cb, d.tipo, d.detalhe,
    CASE WHEN d.user_id = _uid THEN 0 ELSE greatest(1, round(d.km::numeric)) END,
    (((round(d.brg / 45)::int) % 8) + 8) % 8,
    (extract(epoch FROM now() - d.created_at) / 60)::int,
    (SELECT count(*)::int FROM public.radar_sos_ajudas a WHERE a.sos_user_id = d.user_id),
    EXISTS (SELECT 1 FROM public.radar_sos_ajudas a WHERE a.sos_user_id = d.user_id AND a.helper_id = _uid),
    d.user_id = _uid
  FROM d WHERE d.user_id = _uid OR d.km <= 15 ORDER BY (d.user_id = _uid) DESC, d.km LIMIT 20;
END $$;

CREATE OR REPLACE FUNCTION public.vou_ajudar_sos(_id text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _target uuid;
BEGIN
  IF _uid IS NULL OR NOT private.community_has_access(_uid) OR NOT private.community_not_suspended(_uid) THEN
    RAISE EXCEPTION 'Acesso não permitido';
  END IF;
  SELECT s.user_id INTO _target FROM public.get_radar_sos() g
    JOIN public.radar_sos s ON md5(s.user_id::text || s.created_at::text) = g.id
    WHERE g.id = _id AND NOT g.is_own;
  IF _target IS NULL THEN RAISE EXCEPTION 'Pedido não encontrado'; END IF;
  INSERT INTO public.radar_sos_ajudas (sos_user_id, helper_id) VALUES (_target, _uid) ON CONFLICT DO NOTHING;
END $$;

REVOKE ALL ON FUNCTION public.pedir_sos(text, text), public.encerrar_sos(), public.get_radar_sos(), public.vou_ajudar_sos(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pedir_sos(text, text), public.encerrar_sos(), public.get_radar_sos(), public.vou_ajudar_sos(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.sair_checkin()
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  DELETE FROM public.radar_sos WHERE user_id = auth.uid();
  DELETE FROM public.radar_checkins WHERE user_id = auth.uid();
$$;