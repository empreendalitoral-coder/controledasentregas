CREATE TABLE public.ranking_participantes (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  estado text NOT NULL CHECK (estado IN ('AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ranking_participantes TO authenticated;
GRANT ALL ON public.ranking_participantes TO service_role;
ALTER TABLE public.ranking_participantes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own ranking select" ON public.ranking_participantes FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Own ranking insert" ON public.ranking_participantes FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Own ranking update" ON public.ranking_participantes FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Own ranking delete" ON public.ranking_participantes FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

CREATE OR REPLACE FUNCTION public.get_weekly_ranking(_estado text)
RETURNS TABLE(posicao integer, nome text, pacotes integer, taxa numeric, is_own boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH semana AS (
    SELECT date_trunc('week', (now() AT TIME ZONE 'America/Sao_Paulo'))::date AS inicio
  ), tot AS (
    SELECT rp.user_id,
           split_part(trim(coalesce(p.nome, '')), ' ', 1) AS nome,
           sum(coalesce(l.pacotes,0))::int AS pac,
           sum(least(coalesce(l.insucessos,0), coalesce(l.pacotes,0)))::int AS ins
    FROM public.ranking_participantes rp
    JOIN public.profiles p ON p.id = rp.user_id AND p.excluida_em IS NULL
    JOIN public.lancamentos l ON l.user_id = rp.user_id AND l.trabalhou
    CROSS JOIN semana s
    WHERE auth.uid() IS NOT NULL AND rp.estado = _estado
      AND l.data >= s.inicio AND l.data < s.inicio + 7
    GROUP BY rp.user_id, p.nome
    HAVING sum(coalesce(l.pacotes,0)) >= 50
  )
  SELECT (row_number() OVER (ORDER BY (pac - ins)::numeric / pac DESC, pac DESC))::int,
         CASE WHEN nome = '' THEN 'Motorista' ELSE nome END,
         pac,
         round((pac - ins)::numeric / pac * 100, 1),
         user_id = auth.uid()
  FROM tot ORDER BY 1 LIMIT 20;
$$;
REVOKE EXECUTE ON FUNCTION public.get_weekly_ranking(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_weekly_ranking(text) TO authenticated;