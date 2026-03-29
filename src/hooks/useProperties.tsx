import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Property {
  id: string;
  title: string;
  internal_code: string | null;
  price: number;
  property_type: "casa" | "apartamento" | "terreno" | "comercial" | "rural";
  operation_type: "venda" | "locacao" | "venda_e_locacao";
  status: "disponivel" | "reservado" | "vendido" | "alugado";
  city: string;
  neighborhood: string | null;
}

export function usePropertiesForSelect() {
  return useQuery({
    queryKey: ["properties", "select"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("properties")
        .select("id, title, internal_code, price, property_type, operation_type, status, city, neighborhood")
        .order("internal_code", { ascending: true });

      if (error) throw error;
      return data as Property[];
    },
  });
}
