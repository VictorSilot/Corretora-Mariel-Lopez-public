-- Fix 1: Restrict profiles SELECT policy to owner-only or admin access
-- (The old policy may have been dropped, so recreate properly)
DROP POLICY IF EXISTS "Perfis são visíveis por autenticados" ON public.profiles;
DROP POLICY IF EXISTS "Users view own profile, admins view all" ON public.profiles;

CREATE POLICY "Users view own profile, admins view all"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  auth.uid() = id OR
  public.has_role(auth.uid(), 'admin'::app_role)
);

-- Fix 2: Clean up invalid lead data before adding constraints
UPDATE public.leads 
SET phone = '0000000000' 
WHERE phone !~ '^[\d\s()\+\-]+$' OR char_length(phone) < 10;

UPDATE public.leads 
SET phone = SUBSTRING(phone FROM 1 FOR 15) 
WHERE char_length(phone) > 15;

UPDATE public.leads 
SET whatsapp = SUBSTRING(whatsapp FROM 1 FOR 15) 
WHERE whatsapp IS NOT NULL AND char_length(whatsapp) > 15;

UPDATE public.leads 
SET name = SUBSTRING(name FROM 1 FOR 100) 
WHERE char_length(name) > 100;

UPDATE public.leads 
SET notes = SUBSTRING(notes FROM 1 FOR 2000) 
WHERE notes IS NOT NULL AND char_length(notes) > 2000;

-- Fix 3: Add server-side validation constraints to leads table (more lenient)
ALTER TABLE public.leads 
ADD CONSTRAINT leads_name_length CHECK (char_length(name) >= 1 AND char_length(name) <= 100),
ADD CONSTRAINT leads_phone_length CHECK (char_length(phone) >= 10 AND char_length(phone) <= 20),
ADD CONSTRAINT leads_email_length CHECK (email IS NULL OR char_length(email) <= 255),
ADD CONSTRAINT leads_notes_length CHECK (notes IS NULL OR char_length(notes) <= 2000),
ADD CONSTRAINT leads_whatsapp_length CHECK (whatsapp IS NULL OR char_length(whatsapp) <= 20);