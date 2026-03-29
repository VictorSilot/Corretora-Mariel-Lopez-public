-- ===============================================
-- COMPANY SETTINGS TABLE (Admin-only editable)
-- ===============================================
CREATE TABLE public.company_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  value text NOT NULL,
  label text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;

-- Public can read settings
CREATE POLICY "Company settings are public for reading" 
ON public.company_settings FOR SELECT USING (true);

-- Only admins can modify settings
CREATE POLICY "Admins can insert settings" 
ON public.company_settings FOR INSERT 
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update settings" 
ON public.company_settings FOR UPDATE 
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete settings" 
ON public.company_settings FOR DELETE 
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Insert initial company data
INSERT INTO public.company_settings (key, value, label) VALUES
  ('phone', '67992040452', 'Telefone/WhatsApp'),
  ('email', 'mariellopez@creci.org.br', 'E-mail'),
  ('address', 'Av. Principal, 1000 - Cidade, MS', 'Endereço'),
  ('whatsapp', '67992040452', 'WhatsApp'),
  ('business_hours', 'Seg-Sex: 8h-18h | Sáb: 8h-12h', 'Horário de Funcionamento');

-- Trigger for updated_at
CREATE TRIGGER update_company_settings_updated_at
BEFORE UPDATE ON public.company_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- ===============================================
-- ADD PROPERTY OWNER FIELDS (Private - CRM only)
-- ===============================================
ALTER TABLE public.properties
ADD COLUMN IF NOT EXISTS owner_name text,
ADD COLUMN IF NOT EXISTS owner_phone text,
ADD COLUMN IF NOT EXISTS owner_email text;

-- ===============================================
-- TASKS TABLE (Activities & Reminders)
-- ===============================================
CREATE TABLE public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid REFERENCES public.leads(id) ON DELETE CASCADE,
  assigned_to uuid,
  title text NOT NULL,
  description text,
  due_date timestamptz,
  due_time text,
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'cancelled')),
  task_type text DEFAULT 'call' CHECK (task_type IN ('call', 'meeting', 'visit', 'follow_up', 'document', 'other')),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- Admins and corretores can view tasks
CREATE POLICY "Admins e corretores podem ver tasks" 
ON public.tasks FOR SELECT 
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin') OR 
  public.has_role(auth.uid(), 'corretor')
);

-- Admins and corretores can create tasks
CREATE POLICY "Admins e corretores podem inserir tasks" 
ON public.tasks FOR INSERT 
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'admin') OR 
  public.has_role(auth.uid(), 'corretor')
);

-- Admins and corretores can update tasks
CREATE POLICY "Admins e corretores podem atualizar tasks" 
ON public.tasks FOR UPDATE 
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin') OR 
  public.has_role(auth.uid(), 'corretor')
);

-- Only admins can delete tasks
CREATE POLICY "Admins podem deletar tasks" 
ON public.tasks FOR DELETE 
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Trigger for updated_at on tasks
CREATE TRIGGER update_tasks_updated_at
BEFORE UPDATE ON public.tasks
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();