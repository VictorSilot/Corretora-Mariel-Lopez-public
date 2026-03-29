-- Adicionar campo de tipo de operação e código interno para imóveis

-- Criar enum para tipo de operação
CREATE TYPE public.operation_type AS ENUM ('venda', 'locacao');

-- Adicionar coluna de tipo de operação
ALTER TABLE public.properties 
ADD COLUMN operation_type public.operation_type NOT NULL DEFAULT 'venda';

-- Adicionar coluna de código interno (gerado automaticamente)
ALTER TABLE public.properties
ADD COLUMN internal_code TEXT UNIQUE;

-- Criar função para gerar código interno
CREATE OR REPLACE FUNCTION public.generate_property_code()
RETURNS TRIGGER AS $$
DECLARE
  year_prefix TEXT;
  sequence_num INT;
  new_code TEXT;
BEGIN
  year_prefix := TO_CHAR(NOW(), 'YY');
  
  SELECT COALESCE(MAX(
    CASE 
      WHEN internal_code ~ ('^ML' || year_prefix || '[0-9]{4}$') 
      THEN CAST(SUBSTRING(internal_code FROM 5 FOR 4) AS INT)
      ELSE 0
    END
  ), 0) + 1
  INTO sequence_num
  FROM public.properties;
  
  new_code := 'ML' || year_prefix || LPAD(sequence_num::TEXT, 4, '0');
  NEW.internal_code := new_code;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Criar trigger para gerar código automaticamente
CREATE TRIGGER generate_property_code_trigger
BEFORE INSERT ON public.properties
FOR EACH ROW
WHEN (NEW.internal_code IS NULL)
EXECUTE FUNCTION public.generate_property_code();

-- Gerar códigos para imóveis existentes usando DO block
DO $$
DECLARE
  prop RECORD;
  counter INT := 1;
BEGIN
  FOR prop IN SELECT id, created_at FROM public.properties WHERE internal_code IS NULL ORDER BY created_at
  LOOP
    UPDATE public.properties 
    SET internal_code = 'ML' || TO_CHAR(prop.created_at, 'YY') || LPAD(counter::TEXT, 4, '0')
    WHERE id = prop.id;
    counter := counter + 1;
  END LOOP;
END $$;