import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface FinancialTransaction {
  id: string;
  type: 'receita' | 'despesa';
  category: string;
  description: string;
  amount: number;
  transaction_date: string;
  property_id: string | null;
  lead_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export function useFinancialTransactions(filters?: {
  startDate?: string;
  endDate?: string;
  type?: 'receita' | 'despesa';
}) {
  return useQuery({
    queryKey: ["financial-transactions", filters],
    queryFn: async () => {
      let query = supabase
        .from("financial_transactions")
        .select("*")
        .order("transaction_date", { ascending: false });

      if (filters?.startDate) {
        query = query.gte("transaction_date", filters.startDate);
      }
      if (filters?.endDate) {
        query = query.lte("transaction_date", filters.endDate);
      }
      if (filters?.type) {
        query = query.eq("type", filters.type);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as FinancialTransaction[];
    },
  });
}

type TransactionCategory = 
  | 'venda_comissao'
  | 'locacao_comissao'
  | 'agua'
  | 'energia'
  | 'combustivel'
  | 'impostos'
  | 'limpeza'
  | 'atendimento_cliente'
  | 'outros';

export function useCreateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (transaction: {
      type: 'receita' | 'despesa';
      category: TransactionCategory;
      description: string;
      amount: number;
      transaction_date: string;
      property_id?: string | null;
      lead_id?: string | null;
      notes?: string | null;
    }) => {
      const { data, error } = await supabase
        .from("financial_transactions")
        .insert([transaction])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["financial-transactions"] });
    },
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("financial_transactions")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["financial-transactions"] });
    },
  });
}

// Utility functions for financial calculations
export function calculateFinancialSummary(transactions: FinancialTransaction[]) {
  const receitas = transactions
    .filter(t => t.type === 'receita')
    .reduce((sum, t) => sum + Number(t.amount), 0);
  
  const despesas = transactions
    .filter(t => t.type === 'despesa')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  return {
    receitas,
    despesas,
    lucroLiquido: receitas - despesas,
  };
}

export function filterTransactionsByPeriod(
  transactions: FinancialTransaction[],
  period: 'month' | 'quarter' | 'semester' | 'year'
) {
  const now = new Date();
  let startDate: Date;

  switch (period) {
    case 'month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'quarter':
      const quarter = Math.floor(now.getMonth() / 3);
      startDate = new Date(now.getFullYear(), quarter * 3, 1);
      break;
    case 'semester':
      const semester = Math.floor(now.getMonth() / 6);
      startDate = new Date(now.getFullYear(), semester * 6, 1);
      break;
    case 'year':
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
  }

  return transactions.filter(t => new Date(t.transaction_date) >= startDate);
}
