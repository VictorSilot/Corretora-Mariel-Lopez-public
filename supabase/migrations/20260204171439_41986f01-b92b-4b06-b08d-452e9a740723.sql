
-- =====================================================
-- FIX #1: Recriar view properties_public com SECURITY INVOKER
-- Isso garante que a view respeite RLS do usuário que consulta
-- =====================================================

-- Remover a view existente com SECURITY DEFINER
DROP VIEW IF EXISTS public.properties_public;

-- Recriar a view com SECURITY INVOKER (padrão seguro)
-- Esta view expõe apenas dados públicos, SEM campos de proprietário
CREATE VIEW public.properties_public 
WITH (security_invoker = true) AS
SELECT 
    id,
    title,
    description,
    price,
    address,
    city,
    state,
    neighborhood,
    zipcode,
    property_type,
    operation_type,
    status,
    area_total,
    area_built,
    bedrooms,
    bathrooms,
    parking_spots,
    features,
    images,
    internal_code,
    featured,
    created_at,
    updated_at
FROM public.properties;

-- Comentário explicativo
COMMENT ON VIEW public.properties_public IS 
'View pública segura para listagem de imóveis. Usa SECURITY INVOKER para respeitar RLS. Exclui campos sensíveis de proprietário (owner_name, owner_phone, owner_email).';

-- =====================================================
-- FIX #2: Restringir SELECT na tabela properties
-- Apenas admin e corretor podem ver dados completos (incluindo owner_*)
-- =====================================================

-- Remover política pública de leitura existente
DROP POLICY IF EXISTS "Imóveis são públicos para leitura" ON public.properties;

-- Criar política restrita: apenas admin e corretor podem SELECT
CREATE POLICY "Apenas admin e corretor podem ver imóveis completos"
ON public.properties
FOR SELECT
USING (
    has_role(auth.uid(), 'admin'::app_role) 
    OR has_role(auth.uid(), 'corretor'::app_role)
);

-- =====================================================
-- FIX #3: Criar política SELECT para usuários anônimos na view
-- Anônimos só podem ver dados através da view (sem owner_*)
-- =====================================================

-- Precisamos permitir que a view acesse os dados base
-- Mas só para os campos expostos na view
-- Solução: criar uma política que permite SELECT público apenas para a view

-- A abordagem mais segura é usar uma função SECURITY DEFINER específica
-- que retorna apenas os dados públicos, sem expor os campos sensíveis

-- Criar função auxiliar para verificar se é consulta da view pública
-- (Esta é uma abordagem mais robusta que permite leitura pública via view)

-- Alternativa mais simples: permitir SELECT público mas revogar acesso às colunas sensíveis
-- Isso já foi feito parcialmente, mas vamos garantir que funcione

-- Primeiro, garantir que anon não tem acesso direto às colunas sensíveis
REVOKE SELECT (owner_name, owner_phone, owner_email) ON public.properties FROM anon;
REVOKE SELECT (owner_name, owner_phone, owner_email) ON public.properties FROM authenticated;

-- Depois, conceder SELECT apenas às colunas públicas para todos
GRANT SELECT (
    id, title, description, price, address, city, state, neighborhood, 
    zipcode, property_type, operation_type, status, area_total, area_built,
    bedrooms, bathrooms, parking_spots, features, images, internal_code, 
    featured, created_at, updated_at
) ON public.properties TO anon;

GRANT SELECT (
    id, title, description, price, address, city, state, neighborhood, 
    zipcode, property_type, operation_type, status, area_total, area_built,
    bedrooms, bathrooms, parking_spots, features, images, internal_code, 
    featured, created_at, updated_at
) ON public.properties TO authenticated;

-- Garantir que admin e corretor têm acesso total via RLS policy existente
-- (eles já passam pela policy "Apenas admin e corretor podem ver imóveis completos")

-- Para permitir que a view funcione para usuários públicos, 
-- precisamos de uma política que permita SELECT quando acessando apenas colunas públicas
-- Mas PostgreSQL RLS é por linha, não por coluna

-- Solução final: criar duas políticas
-- 1. Política para admin/corretor com acesso total (já criada acima)
-- 2. Política para leitura pública que permite SELECT (as colunas são controladas por GRANT)

-- Adicionar política pública que permite SELECT (colunas restritas via GRANT)
CREATE POLICY "Leitura pública com colunas restritas"
ON public.properties
FOR SELECT
USING (true);

-- A segurança das colunas sensíveis é garantida pelo REVOKE SELECT nas colunas específicas
-- Qualquer tentativa de SELECT owner_name, owner_phone, owner_email por anon retornará erro

-- =====================================================
-- Verificação: Garantir que a view pode ser acessada publicamente
-- =====================================================

-- Conceder SELECT na view para todos
GRANT SELECT ON public.properties_public TO anon;
GRANT SELECT ON public.properties_public TO authenticated;
