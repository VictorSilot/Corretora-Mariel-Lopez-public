-- Fix RLS policies to use proper role-based access control

-- Drop existing overly permissive policies for leads
DROP POLICY IF EXISTS "Autenticados podem atualizar leads" ON public.leads;
DROP POLICY IF EXISTS "Autenticados podem deletar leads" ON public.leads;
DROP POLICY IF EXISTS "Autenticados podem ver leads" ON public.leads;

-- Create new role-based policies for leads
CREATE POLICY "Admins e corretores podem ver leads"
ON public.leads
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin') OR 
  public.has_role(auth.uid(), 'corretor')
);

CREATE POLICY "Admins e corretores podem atualizar leads"
ON public.leads
FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin') OR 
  public.has_role(auth.uid(), 'corretor')
);

CREATE POLICY "Admins podem deletar leads"
ON public.leads
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Drop existing overly permissive policies for lead_interactions
DROP POLICY IF EXISTS "Autenticados podem atualizar interações" ON public.lead_interactions;
DROP POLICY IF EXISTS "Autenticados podem deletar interações" ON public.lead_interactions;
DROP POLICY IF EXISTS "Autenticados podem inserir interações" ON public.lead_interactions;
DROP POLICY IF EXISTS "Autenticados podem ver interações" ON public.lead_interactions;

-- Create new role-based policies for lead_interactions
CREATE POLICY "Admins e corretores podem ver interações"
ON public.lead_interactions
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin') OR 
  public.has_role(auth.uid(), 'corretor')
);

CREATE POLICY "Admins e corretores podem inserir interações"
ON public.lead_interactions
FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'admin') OR 
  public.has_role(auth.uid(), 'corretor')
);

CREATE POLICY "Admins e corretores podem atualizar interações"
ON public.lead_interactions
FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin') OR 
  public.has_role(auth.uid(), 'corretor')
);

CREATE POLICY "Admins podem deletar interações"
ON public.lead_interactions
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Drop existing overly permissive policies for properties (write operations)
DROP POLICY IF EXISTS "Autenticados podem atualizar imóveis" ON public.properties;
DROP POLICY IF EXISTS "Autenticados podem deletar imóveis" ON public.properties;
DROP POLICY IF EXISTS "Autenticados podem inserir imóveis" ON public.properties;

-- Create new role-based policies for properties
CREATE POLICY "Admins e corretores podem inserir imóveis"
ON public.properties
FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'admin') OR 
  public.has_role(auth.uid(), 'corretor')
);

CREATE POLICY "Admins e corretores podem atualizar imóveis"
ON public.properties
FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin') OR 
  public.has_role(auth.uid(), 'corretor')
);

CREATE POLICY "Admins podem deletar imóveis"
ON public.properties
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Fix search_path for existing functions
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;