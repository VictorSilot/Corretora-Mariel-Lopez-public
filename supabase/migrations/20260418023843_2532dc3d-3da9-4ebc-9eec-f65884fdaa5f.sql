-- 1. Sub-status de ocupación para alquiler
CREATE TYPE public.rental_status AS ENUM ('disponivel_locacao', 'ocupado', 'em_manutencao', 'reservado_locacao');

ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS rental_status public.rental_status DEFAULT 'disponivel_locacao';

-- 2. Tabla de Clientes (separada de Leads, con datos completos para contrato)
CREATE TABLE IF NOT EXISTS public.clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text,
  phone text NOT NULL,
  whatsapp text,
  document_type text, -- CPF / CNPJ / RG
  document_number text,
  birth_date date,
  address text,
  city text,
  state text,
  zipcode text,
  notes text,
  client_type text NOT NULL DEFAULT 'inquilino', -- inquilino / comprador / proprietario
  source_lead_id uuid, -- referencia opcional al lead de origen
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_clients_full_name ON public.clients(full_name);
CREATE INDEX IF NOT EXISTS idx_clients_phone ON public.clients(phone);

ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff manage clients" ON public.clients
  FOR ALL TO public
  USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'corretor'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'corretor'::app_role));

CREATE TRIGGER update_clients_updated_at
  BEFORE UPDATE ON public.clients
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3. Contratos de locación
CREATE TABLE IF NOT EXISTS public.rental_contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
  start_date date NOT NULL,
  end_date date,
  monthly_rent numeric NOT NULL,
  due_day integer NOT NULL DEFAULT 5 CHECK (due_day BETWEEN 1 AND 31),
  deposit_amount numeric DEFAULT 0,
  status text NOT NULL DEFAULT 'ativo', -- ativo / encerrado / cancelado
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rental_contracts_property ON public.rental_contracts(property_id);
CREATE INDEX IF NOT EXISTS idx_rental_contracts_client ON public.rental_contracts(client_id);
CREATE INDEX IF NOT EXISTS idx_rental_contracts_status ON public.rental_contracts(status);

ALTER TABLE public.rental_contracts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff manage rental contracts" ON public.rental_contracts
  FOR ALL TO public
  USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'corretor'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'corretor'::app_role));

CREATE TRIGGER update_rental_contracts_updated_at
  BEFORE UPDATE ON public.rental_contracts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 4. Pagos mensuales
CREATE TABLE IF NOT EXISTS public.rental_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid NOT NULL REFERENCES public.rental_contracts(id) ON DELETE CASCADE,
  reference_month date NOT NULL, -- primer día del mes de referencia
  due_date date NOT NULL,
  amount numeric NOT NULL,
  paid_amount numeric DEFAULT 0,
  paid_at date,
  status text NOT NULL DEFAULT 'pendente', -- pendente / pago / atrasado / parcial / cancelado
  payment_method text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (contract_id, reference_month)
);

CREATE INDEX IF NOT EXISTS idx_rental_payments_contract ON public.rental_payments(contract_id);
CREATE INDEX IF NOT EXISTS idx_rental_payments_status ON public.rental_payments(status);
CREATE INDEX IF NOT EXISTS idx_rental_payments_due_date ON public.rental_payments(due_date);

ALTER TABLE public.rental_payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff manage rental payments" ON public.rental_payments
  FOR ALL TO public
  USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'corretor'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'corretor'::app_role));

CREATE TRIGGER update_rental_payments_updated_at
  BEFORE UPDATE ON public.rental_payments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 5. Función para auto-marcar pagos atrasados (se puede llamar al listar)
CREATE OR REPLACE FUNCTION public.mark_overdue_payments()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.rental_payments
  SET status = 'atrasado'
  WHERE status = 'pendente' AND due_date < CURRENT_DATE;
$$;

GRANT EXECUTE ON FUNCTION public.mark_overdue_payments() TO authenticated;

-- 6. Función para generar la próxima mensualidad de un contrato
CREATE OR REPLACE FUNCTION public.generate_next_rental_payment(_contract_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_contract public.rental_contracts%ROWTYPE;
  v_next_month date;
  v_due_date date;
  v_payment_id uuid;
BEGIN
  SELECT * INTO v_contract FROM public.rental_contracts WHERE id = _contract_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Contract not found'; END IF;

  -- Próximo mes a generar = max(reference_month) existente + 1 mes, o start_date truncado
  SELECT COALESCE(MAX(reference_month) + interval '1 month', date_trunc('month', v_contract.start_date))::date
  INTO v_next_month
  FROM public.rental_payments WHERE contract_id = _contract_id;

  v_due_date := (date_trunc('month', v_next_month) + (v_contract.due_day - 1) * interval '1 day')::date;

  INSERT INTO public.rental_payments (contract_id, reference_month, due_date, amount)
  VALUES (_contract_id, v_next_month, v_due_date, v_contract.monthly_rent)
  RETURNING id INTO v_payment_id;

  RETURN v_payment_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.generate_next_rental_payment(uuid) TO authenticated;