CREATE TABLE public.mei_perfil (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  data_abertura date,
  tipo text NOT NULL DEFAULT 'comum' CHECK (tipo IN ('comum','caminhoneiro')),
  cnae text CHECK (cnae IS NULL OR char_length(cnae) <= 120),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.mei_das (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  competencia text NOT NULL CHECK (competencia ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  receita_externa numeric NOT NULL DEFAULT 0 CHECK (receita_externa >= 0 AND receita_externa < 10000000),
  das_pago boolean NOT NULL DEFAULT false,
  valor_das numeric CHECK (valor_das IS NULL OR (valor_das >= 0 AND valor_das < 100000)),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, competencia)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mei_perfil TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mei_das TO authenticated;
GRANT ALL ON public.mei_perfil TO service_role;
GRANT ALL ON public.mei_das TO service_role;
ALTER TABLE public.mei_perfil ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mei_das ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Dono gerencia perfil MEI" ON public.mei_perfil FOR ALL TO authenticated
  USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Premium perfil MEI" ON public.mei_perfil AS RESTRICTIVE FOR ALL TO authenticated
  USING (public.has_financial_premium_access()) WITH CHECK (public.has_financial_premium_access());
CREATE POLICY "Dono gerencia DAS" ON public.mei_das FOR ALL TO authenticated
  USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Premium DAS" ON public.mei_das AS RESTRICTIVE FOR ALL TO authenticated
  USING (public.has_financial_premium_access()) WITH CHECK (public.has_financial_premium_access());