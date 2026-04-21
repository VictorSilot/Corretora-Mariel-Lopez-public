
-- ============ ENUMS ============
CREATE TYPE public.app_role AS ENUM ('admin', 'corretor', 'cliente');
CREATE TYPE public.property_type AS ENUM ('casa', 'apartamento', 'terreno', 'comercial', 'rural');
CREATE TYPE public.operation_type AS ENUM ('venda', 'locacao', 'venda_e_locacao');
CREATE TYPE public.property_status AS ENUM ('disponivel', 'reservado', 'vendido', 'alugado');
CREATE TYPE public.lead_status AS ENUM ('novo', 'contatado', 'visita_agendada', 'negociacao', 'venda_fechada', 'perdido');
CREATE TYPE public.lead_temperature AS ENUM ('quente', 'morno', 'frio');
CREATE TYPE public.lead_source AS ENUM ('site', 'whatsapp', 'manual', 'indicacao', 'site_servicos', 'outro');
CREATE TYPE public.task_priority AS ENUM ('low', 'medium', 'high');
CREATE TYPE public.task_status AS ENUM ('pending', 'completed', 'cancelled');
CREATE TYPE public.task_type AS ENUM ('call', 'meeting', 'visit', 'follow_up', 'document', 'other');
CREATE TYPE public.transaction_type AS ENUM ('receita', 'despesa');

-- ============ TIMESTAMP TRIGGER ============
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

-- ============ PROFILES ============
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ USER ROLES ============
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function (avoids RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
  -- Default role: cliente
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'cliente');
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Profiles RLS
CREATE POLICY "Users view own profile" ON public.profiles FOR SELECT
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- User roles RLS
CREATE POLICY "Users view own roles" ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage roles" ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============ COMPANY SETTINGS ============
CREATE TABLE public.company_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL,
  label TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER company_settings_updated_at BEFORE UPDATE ON public.company_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE POLICY "Anyone can read settings" ON public.company_settings FOR SELECT USING (true);
CREATE POLICY "Admins manage settings" ON public.company_settings FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============ PROPERTIES ============
CREATE SEQUENCE public.property_code_seq START 1;
CREATE TABLE public.properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  internal_code TEXT UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  price NUMERIC(14,2) NOT NULL,
  property_type property_type NOT NULL DEFAULT 'casa',
  operation_type operation_type NOT NULL DEFAULT 'venda',
  status property_status NOT NULL DEFAULT 'disponivel',
  address TEXT NOT NULL,
  neighborhood TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'MS',
  zipcode TEXT,
  bedrooms INTEGER DEFAULT 0,
  bathrooms INTEGER DEFAULT 0,
  parking_spots INTEGER DEFAULT 0,
  area_total NUMERIC(10,2),
  area_built NUMERIC(10,2),
  featured BOOLEAN NOT NULL DEFAULT false,
  images TEXT[] NOT NULL DEFAULT '{}',
  features TEXT[] NOT NULL DEFAULT '{}',
  -- Private owner data (CRM only)
  owner_name TEXT,
  owner_phone TEXT,
  owner_email TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER properties_updated_at BEFORE UPDATE ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto internal_code
CREATE OR REPLACE FUNCTION public.set_property_code()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.internal_code IS NULL THEN
    NEW.internal_code := 'IMV-' || LPAD(nextval('public.property_code_seq')::text, 5, '0');
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER properties_set_code BEFORE INSERT ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.set_property_code();

-- Properties RLS — base table is admin/corretor only (owner data is private)
CREATE POLICY "Staff view all properties" ON public.properties FOR SELECT
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'corretor'));
CREATE POLICY "Staff insert properties" ON public.properties FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'corretor'));
CREATE POLICY "Staff update properties" ON public.properties FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'corretor'));
CREATE POLICY "Admins delete properties" ON public.properties FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

-- Public view (no owner data)
CREATE VIEW public.properties_public WITH (security_invoker=on) AS
SELECT id, internal_code, title, description, price, property_type, operation_type, status,
       address, neighborhood, city, state, zipcode,
       bedrooms, bathrooms, parking_spots, area_total, area_built,
       featured, images, features, created_at, updated_at
FROM public.properties
WHERE status IN ('disponivel', 'reservado');

-- Allow public read of the view by exposing a security-definer-style policy via separate table-less SELECT
-- The view uses security_invoker, so we need a SELECT policy on the base table for anon users limited to non-sensitive read
-- Instead, grant SELECT on the view to anon/authenticated and add a permissive read policy for non-owner columns.
-- Since security_invoker requires base table access, we add a permissive SELECT policy that ONLY the view will use:
CREATE POLICY "Public read available properties" ON public.properties FOR SELECT
  USING (status IN ('disponivel', 'reservado'));
-- NOTE: anon clients querying the base table directly will see all NON-sensitive columns, but
-- the frontend always queries properties_public which excludes owner_*. To prevent direct access
-- to owner_* columns from anon, we revoke column-level select for anon:
REVOKE SELECT ON public.properties FROM anon;
GRANT SELECT (id, internal_code, title, description, price, property_type, operation_type, status,
              address, neighborhood, city, state, zipcode, bedrooms, bathrooms, parking_spots,
              area_total, area_built, featured, images, features, created_at, updated_at)
  ON public.properties TO anon;
GRANT SELECT ON public.properties_public TO anon, authenticated;

-- ============ LEADS ============
CREATE TABLE public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp TEXT,
  email TEXT,
  property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
  source lead_source NOT NULL DEFAULT 'site',
  status lead_status NOT NULL DEFAULT 'novo',
  temperature lead_temperature NOT NULL DEFAULT 'morno',
  notes TEXT,
  ai_summary TEXT,
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER leads_updated_at BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE POLICY "Anyone can create lead" ON public.leads FOR INSERT WITH CHECK (true);
CREATE POLICY "Staff view leads" ON public.leads FOR SELECT
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'corretor'));
CREATE POLICY "Staff update leads" ON public.leads FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'corretor'));
CREATE POLICY "Admins delete leads" ON public.leads FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

-- ============ LEAD INTERACTIONS ============
CREATE TABLE public.lead_interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  description TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.lead_interactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff manage interactions" ON public.lead_interactions FOR ALL
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'corretor'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'corretor'));

-- ============ TASKS ============
CREATE TABLE public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES public.leads(id) ON DELETE CASCADE,
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  due_date DATE,
  due_time TIME,
  priority task_priority NOT NULL DEFAULT 'medium',
  status task_status NOT NULL DEFAULT 'pending',
  task_type task_type NOT NULL DEFAULT 'other',
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER tasks_updated_at BEFORE UPDATE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE POLICY "Staff manage tasks" ON public.tasks FOR ALL
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'corretor'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'corretor'));

-- ============ FINANCIAL ============
CREATE TABLE public.financial_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type transaction_type NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC(14,2) NOT NULL,
  transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  notes TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.financial_transactions ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER financial_updated_at BEFORE UPDATE ON public.financial_transactions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE POLICY "Admins manage finance" ON public.financial_transactions FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Corretores read finance" ON public.financial_transactions FOR SELECT
  USING (public.has_role(auth.uid(), 'corretor'));

-- ============ FAVORITES (anonymous, by session) ============
CREATE TABLE public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (property_id, session_id)
);
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone manages own favorites" ON public.favorites FOR ALL
  USING (true) WITH CHECK (true);

-- ============ STORAGE BUCKET FOR PROPERTY IMAGES ============
INSERT INTO storage.buckets (id, name, public) VALUES ('property-images', 'property-images', true);
CREATE POLICY "Public read property images" ON storage.objects FOR SELECT
  USING (bucket_id = 'property-images');
CREATE POLICY "Staff upload property images" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'property-images' AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'corretor')));
CREATE POLICY "Staff update property images" ON storage.objects FOR UPDATE
  USING (bucket_id = 'property-images' AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'corretor')));
CREATE POLICY "Staff delete property images" ON storage.objects FOR DELETE
  USING (bucket_id = 'property-images' AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'corretor')));

-- ============ DEFAULT COMPANY SETTINGS ============
INSERT INTO public.company_settings (key, value, label) VALUES
  ('company_name', 'Mariel López Imóveis', 'Nome da Empresa'),
  ('whatsapp', '67992040452', 'WhatsApp'),
  ('phone', '67992040452', 'Telefone'),
  ('email', 'contato@mariellopez.com.br', 'E-mail'),
  ('creci', 'CRECI/MS 12345', 'CRECI'),
  ('address', 'Campo Grande, MS', 'Endereço');
