import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

// ============= TYPES =============
export interface Client {
  id: string;
  full_name: string;
  email: string | null;
  phone: string;
  whatsapp: string | null;
  document_type: string | null;
  document_number: string | null;
  birth_date: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zipcode: string | null;
  notes: string | null;
  client_type: string;
  source_lead_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface RentalContract {
  id: string;
  property_id: string;
  client_id: string;
  start_date: string;
  end_date: string | null;
  monthly_rent: number;
  due_day: number;
  deposit_amount: number | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  client?: Client;
  property?: { id: string; title: string; internal_code: string | null; address: string; city: string };
}

export interface RentalPayment {
  id: string;
  contract_id: string;
  reference_month: string;
  due_date: string;
  amount: number;
  paid_amount: number | null;
  paid_at: string | null;
  status: string;
  payment_method: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  contract?: RentalContract;
}

// ============= CLIENTS =============
export function useClients() {
  return useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("clients" as any)
        .select("*")
        .order("full_name", { ascending: true });
      if (error) throw error;
      return data as unknown as Client[];
    },
  });
}

export function useUpsertClient() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (payload: Partial<Client> & { id?: string }) => {
      const { id, ...rest } = payload;
      if (id) {
        const { data, error } = await supabase.from("clients" as any).update(rest).eq("id", id).select().single();
        if (error) throw error;
        return data;
      }
      const { data, error } = await supabase.from("clients" as any).insert(rest as any).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["clients"] });
      toast({ title: "Cliente salvo com sucesso" });
    },
    onError: (e: any) => toast({ title: "Erro ao salvar cliente", description: e.message, variant: "destructive" }),
  });
}

export function useDeleteClient() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("clients" as any).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["clients"] });
      toast({ title: "Cliente excluído" });
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });
}

// ============= RENTAL PROPERTIES =============
export function useRentalProperties() {
  return useQuery({
    queryKey: ["rental-properties"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .in("operation_type", ["locacao", "venda_e_locacao"])
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

// ============= CONTRACTS =============
export function useRentalContracts() {
  return useQuery({
    queryKey: ["rental-contracts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("rental_contracts" as any)
        .select(`*, client:clients(*), property:properties(id, title, internal_code, address, city)`)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as RentalContract[];
    },
  });
}

export function useUpsertContract() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (payload: Partial<RentalContract> & { id?: string }) => {
      const { id, client, property, ...rest } = payload as any;
      if (id) {
        const { data, error } = await supabase.from("rental_contracts" as any).update(rest).eq("id", id).select().single();
        if (error) throw error;
        return data;
      }
      const { data, error } = await supabase.from("rental_contracts" as any).insert(rest).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["rental-contracts"] });
      qc.invalidateQueries({ queryKey: ["rental-payments"] });
      toast({ title: "Contrato salvo" });
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });
}

export function useDeleteContract() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("rental_contracts" as any).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["rental-contracts"] });
      toast({ title: "Contrato excluído" });
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });
}

// ============= PAYMENTS =============
export function useRentalPayments() {
  return useQuery({
    queryKey: ["rental-payments"],
    queryFn: async () => {
      // Marca atrasados
      await supabase.rpc("mark_overdue_payments" as any);
      const { data, error } = await supabase
        .from("rental_payments" as any)
        .select(`*, contract:rental_contracts(*, client:clients(*), property:properties(id, title, internal_code))`)
        .order("due_date", { ascending: false });
      if (error) throw error;
      return data as unknown as RentalPayment[];
    },
  });
}

export function useUpdatePayment() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (payload: Partial<RentalPayment> & { id: string }) => {
      const { id, contract, ...rest } = payload as any;
      const { data, error } = await supabase.from("rental_payments" as any).update(rest).eq("id", id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["rental-payments"] });
      toast({ title: "Pagamento atualizado" });
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });
}

export function useGenerateNextPayment() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (contractId: string) => {
      const { data, error } = await supabase.rpc("generate_next_rental_payment" as any, { _contract_id: contractId });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["rental-payments"] });
      toast({ title: "Próxima mensalidade gerada" });
    },
    onError: (e: any) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });
}
