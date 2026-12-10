CREATE TABLE public.radar_checkins (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  lat numeric(6,2) NOT NULL,
  lng numeric(6,2) NOT NULL,
  bairro text CHECK (bairro IS NULL OR char_length(bairro) <= 40),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT now() + interval '4 hours'
);
CREATE INDEX radar_checkins_expires_idx ON public.radar_checkins (expires_at);
GRANT ALL ON public.radar_checkins TO service_role;
ALTER TABLE public.radar_checkins ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.fazer_checkin(_lat double precision, _lng double precision, _bairro text)
RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _b text := nullif(btrim(_bairro), ''); _exp timestamptz := now() + interval '4 hours';
BEGIN
  IF _uid IS NULL OR NOT private.community_has_access(_uid) OR NOT private.community_not_suspended(_uid) THEN
    RAISE EXCEPTION 'Acesso não permitido';
  END IF;
  IF _lat IS NULL OR _lng IS NULL OR _lat NOT BETWEEN -35 AND 6 OR _lng NOT BETWEEN -75 AND -28 THEN
    RAISE EXCEPTION 'Localização fora do Brasil';
  END IF;
  IF _b IS NOT NULL AND (char_length(_b) > 40 OR _b ~* '(https?://|www\.)') THEN
    RAISE EXCEPTION 'Bairro inválido';
  END IF;
  INSERT INTO public.radar_checkins (user_id, lat, lng, bairro, created_at, expires_at)
  VALUES (_uid, round(_lat::numeric, 2), round(_lng::numeric, 2), _b, now(), _exp)
  ON CONFLICT (user_id) DO UPDATE SET lat = excluded.lat, lng = excluded.lng, bairro = excluded.bairro, created_at = now(), expires_at = _exp;
  RETURN _exp;
END $$;

CREATE OR REPLACE FUNCTION public.sair_checkin()
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  DELETE FROM public.radar_checkins WHERE user_id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.get_radar_parceiros()
RETURNS TABLE(nome text, foto text, bairro text, distancia_km numeric, direcao integer, minutos integer, is_own boolean, meu_expira timestamptz)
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
    SELECT c.*, p.nome AS pnome, p.foto AS pfoto,
      6371 * 2 * asin(sqrt(power(sin(radians((c.lat - _me.lat)::float8) / 2), 2)
        + cos(radians(_me.lat::float8)) * cos(radians(c.lat::float8)) * power(sin(radians((c.lng - _me.lng)::float8) / 2), 2))) AS km,
      degrees(atan2((c.lng - _me.lng)::float8 * cos(radians(_me.lat::float8)), (c.lat - _me.lat)::float8)) AS brg
    FROM public.radar_checkins c JOIN public.profiles p ON p.id = c.user_id
    WHERE c.expires_at > now() AND p.excluida_em IS NULL
      AND (c.user_id = _uid OR private.community_has_access(c.user_id))
      AND NOT EXISTS (SELECT 1 FROM public.community_blocks b WHERE (b.blocker_id = _uid AND b.blocked_id = c.user_id) OR (b.blocker_id = c.user_id AND b.blocked_id = _uid))
  )
  SELECT split_part(btrim(coalesce(d.pnome, 'Parceiro')), ' ', 1), d.pfoto, d.bairro,
    CASE WHEN d.user_id = _uid THEN 0 ELSE greatest(1, round(d.km::numeric)) END,
    (((round(d.brg / 45)::int) % 8) + 8) % 8,
    (extract(epoch FROM now() - d.created_at) / 60)::int,
    d.user_id = _uid, CASE WHEN d.user_id = _uid THEN d.expires_at END
  FROM d WHERE d.km <= 30 ORDER BY (d.user_id = _uid) DESC, d.km LIMIT 50;
END $$;

REVOKE ALL ON FUNCTION public.fazer_checkin(double precision, double precision, text), public.sair_checkin(), public.get_radar_parceiros() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.fazer_checkin(double precision, double precision, text), public.sair_checkin(), public.get_radar_parceiros() TO authenticated;