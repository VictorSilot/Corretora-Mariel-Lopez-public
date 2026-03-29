
-- =====================================================
-- CORREÇÃO FINAL: Remover política pública redundante
-- A view properties_public deve ser a única interface pública
-- =====================================================

-- Remover a política pública que permite SELECT com colunas restritas
-- (já que usamos a view properties_public para acesso público)
DROP POLICY IF EXISTS "Leitura pública com colunas restritas" ON public.properties;

-- Revogar GRANTs de colunas públicas para anon e authenticated
-- (a view properties_public será o único ponto de acesso público)
REVOKE ALL ON public.properties FROM anon;
REVOKE ALL ON public.properties FROM authenticated;

-- Conceder acesso completo apenas para authenticated (necessário para RLS funcionar)
GRANT SELECT, INSERT, UPDATE, DELETE ON public.properties TO authenticated;

-- A view properties_public permanece acessível publicamente (já configurada)
-- Anon só pode ler via view, não diretamente na tabela
