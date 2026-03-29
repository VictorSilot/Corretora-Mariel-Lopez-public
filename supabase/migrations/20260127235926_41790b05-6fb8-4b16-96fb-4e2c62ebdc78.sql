-- Criar módulo financeiro

-- Criar enum para tipo de transação
CREATE TYPE public.transaction_type AS ENUM ('receita', 'despesa');

-- Criar enum para categoria de transação
CREATE TYPE public.transaction_category AS ENUM (
  'venda_comissao',
  'locacao_comissao',
  'agua',
  'energia',
  'combustivel',
  'impostos',
  'limpeza',
  'atendimento_cliente',
  'outros'
);

-- Criar tabela de transações financeiras
CREATE TABLE public.financial_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  type transaction_type NOT NULL,
  category transaction_category NOT NULL,
  description TEXT NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.financial_transactions ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Admins podem ver transações"
ON public.financial_transactions FOR SELECT
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem inserir transações"
ON public.financial_transactions FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem atualizar transações"
ON public.financial_transactions FOR UPDATE
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem deletar transações"
ON public.financial_transactions FOR DELETE
USING (has_role(auth.uid(), 'admin'));

-- Trigger para updated_at
CREATE TRIGGER update_financial_transactions_updated_at
BEFORE UPDATE ON public.financial_transactions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();