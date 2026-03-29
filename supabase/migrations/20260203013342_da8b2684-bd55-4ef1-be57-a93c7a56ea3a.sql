-- Add 'venda_e_locacao' value to the operation_type enum
ALTER TYPE public.operation_type ADD VALUE IF NOT EXISTS 'venda_e_locacao';