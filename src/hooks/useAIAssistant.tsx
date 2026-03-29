import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface LeadData {
  name: string;
  phone?: string;
  email?: string;
  notes?: string;
  source?: string;
  status?: string;
  temperature?: string;
  interactions?: Array<{ type: string; description: string; created_at: string }>;
  property_interest?: string;
}

interface AIResponse {
  result: string;
  type: string;
}

export function useAIAssistant() {
  const [loading, setLoading] = useState(false);

  const classifyLead = async (lead: LeadData): Promise<string | null> => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke<AIResponse>("ai-assistant", {
        body: { type: "classify", lead },
      });

      if (error) throw error;
      
      const result = data?.result?.toLowerCase().trim();
      if (result && ["quente", "morno", "frio"].includes(result)) {
        return result as "quente" | "morno" | "frio";
      }
      return "morno";
    } catch (error) {
      console.error("AI classification error:", error);
      toast({
        title: "Erro na classificação",
        description: "Não foi possível classificar o lead automaticamente.",
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const suggestMessage = async (lead: LeadData, context?: string): Promise<string | null> => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke<AIResponse>("ai-assistant", {
        body: { type: "suggest_message", lead, context },
      });

      if (error) throw error;
      return data?.result || null;
    } catch (error) {
      console.error("AI suggestion error:", error);
      toast({
        title: "Erro ao gerar sugestão",
        description: "Não foi possível gerar a mensagem sugerida.",
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const summarizeHistory = async (lead: LeadData): Promise<string | null> => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke<AIResponse>("ai-assistant", {
        body: { type: "summarize", lead },
      });

      if (error) throw error;
      return data?.result || null;
    } catch (error) {
      console.error("AI summary error:", error);
      toast({
        title: "Erro ao gerar resumo",
        description: "Não foi possível gerar o resumo do histórico.",
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getPipelineInsights = async (leads: LeadData[]): Promise<string | null> => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke<AIResponse>("ai-assistant", {
        body: { type: "insights", leads },
      });

      if (error) throw error;
      return data?.result || null;
    } catch (error) {
      console.error("AI insights error:", error);
      toast({
        title: "Erro ao gerar insights",
        description: "Não foi possível gerar os insights do pipeline.",
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    classifyLead,
    suggestMessage,
    summarizeHistory,
    getPipelineInsights,
  };
}
