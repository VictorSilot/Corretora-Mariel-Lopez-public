import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface CompanySetting {
  id: string;
  key: string;
  value: string;
  label: string | null;
}

export function useCompanySettings() {
  return useQuery({
    queryKey: ["company-settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("company_settings")
        .select("*");
      
      if (error) throw error;
      
      // Transform to object for easy access
      const settings: Record<string, string> = {};
      data?.forEach((setting) => {
        settings[setting.key] = setting.value;
      });
      
      return { raw: data, settings };
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useUpdateCompanySetting() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ key, value }: { key: string; value: string }) => {
      // First check if setting exists
      const { data: existing } = await supabase
        .from("company_settings")
        .select("id")
        .eq("key", key)
        .single();
      
      if (existing) {
        // Update existing
        const { error } = await supabase
          .from("company_settings")
          .update({ value })
          .eq("key", key);
        
        if (error) throw error;
      } else {
        // Insert new
        const { error } = await supabase
          .from("company_settings")
          .insert({ key, value });
        
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["company-settings"] });
    },
  });
}

// Utility function to format phone for WhatsApp
export function formatWhatsAppLink(phone: string, message?: string): string {
  const cleanPhone = phone.replace(/\D/g, "");
  const phoneWithCountry = cleanPhone.startsWith("55") ? cleanPhone : `55${cleanPhone}`;
  const encodedMessage = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${phoneWithCountry}${encodedMessage}`;
}

// Utility function to format phone for display
export function formatPhoneDisplay(phone: string): string {
  const clean = phone.replace(/\D/g, "");
  if (clean.length === 11) {
    return `(${clean.slice(0, 2)}) ${clean.slice(2, 7)}-${clean.slice(7)}`;
  }
  if (clean.length === 10) {
    return `(${clean.slice(0, 2)}) ${clean.slice(2, 6)}-${clean.slice(6)}`;
  }
  return phone;
}
