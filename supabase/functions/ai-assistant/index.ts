import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface LeadData {
  name: string;
  phone?: string;
  email?: string;
  notes?: string;
  source?: string;
  interactions?: Array<{ type: string; description: string; created_at: string }>;
  property_interest?: string;
}

interface RequestBody {
  type: "classify" | "suggest_message" | "summarize" | "insights";
  lead?: LeadData;
  context?: string;
  leads?: LeadData[];
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // 1. Check for Authorization header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      console.error("Missing or invalid authorization header");
      return new Response(
        JSON.stringify({ error: "Missing authorization header" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 2. Create Supabase client with user's auth token
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );

    // 3. Verify user session
    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabaseClient.auth.getClaims(token);

    if (claimsError || !claimsData?.claims) {
      console.error("Auth verification failed:", claimsError);
      return new Response(
        JSON.stringify({ error: "Unauthorized - invalid token" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = claimsData.claims.sub;
    if (!userId) {
      console.error("No user ID in claims");
      return new Response(
        JSON.stringify({ error: "Unauthorized - no user ID" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 4. Check user role (must be admin or corretor)
    const { data: roleData, error: roleError } = await supabaseClient
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle();

    if (roleError) {
      console.error("Role check error:", roleError);
      return new Response(
        JSON.stringify({ error: "Authorization check failed" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!roleData || !["admin", "corretor"].includes(roleData.role)) {
      console.error("User lacks required role:", userId, roleData?.role);
      return new Response(
        JSON.stringify({ error: "Forbidden - requires admin or corretor role" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Authenticated user:", userId, "with role:", roleData.role);

    // 5. Proceed with AI logic
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const { type, lead, context, leads } = await req.json() as RequestBody;

    let systemPrompt = "";
    let userPrompt = "";

    switch (type) {
      case "classify":
        systemPrompt = `Você é um especialista em classificação de leads imobiliários. 
Analise as informações do lead e classifique sua temperatura como:
- "quente": Lead com alta probabilidade de compra - demonstra urgência, já visitou imóveis, tem financiamento aprovado, faz perguntas específicas sobre pagamento
- "morno": Lead interessado mas sem urgência imediata - está pesquisando, ainda não definiu orçamento ou localização
- "frio": Lead com baixo interesse no momento - apenas curiosidade, sem previsão de compra

Responda APENAS com uma das palavras: quente, morno, frio`;

        userPrompt = `Analise este lead:
Nome: ${lead?.name}
Telefone: ${lead?.phone || "Não informado"}
Email: ${lead?.email || "Não informado"}
Origem: ${lead?.source || "site"}
Interesse em imóvel: ${lead?.property_interest || "Não especificado"}
Observações: ${lead?.notes || "Nenhuma"}
Histórico de interações: ${lead?.interactions?.map(i => `${i.type}: ${i.description}`).join("; ") || "Nenhuma interação registrada"}`;
        break;

      case "suggest_message":
        systemPrompt = `Você é um corretor de imóveis profissional e experiente. 
Crie uma mensagem personalizada para WhatsApp para o lead, considerando:
- Seja cordial e profissional
- Mencione o nome do cliente
- Seja breve e objetivo (máximo 3 linhas)
- Se houver interesse em imóvel específico, mencione
- Termine com uma pergunta aberta para engajar
- Use português brasileiro informal mas respeitoso`;

        userPrompt = `Crie uma mensagem de WhatsApp para:
Nome: ${lead?.name}
Interesse: ${lead?.property_interest || "imóveis em geral"}
Contexto: ${context || "primeiro contato"}
Última interação: ${lead?.interactions?.[0]?.description || "Nenhuma"}`;
        break;

      case "summarize":
        systemPrompt = `Você é um assistente de CRM imobiliário.
Crie um resumo conciso do histórico do cliente em 2-3 frases.
Destaque: interesse, status atual, próximos passos recomendados.`;

        userPrompt = `Resuma o histórico deste cliente:
Nome: ${lead?.name}
Interações: ${lead?.interactions?.map(i => `[${i.created_at}] ${i.type}: ${i.description}`).join("\n") || "Nenhuma"}
Notas: ${lead?.notes || "Nenhuma"}`;
        break;

      case "insights":
        systemPrompt = `Você é um analista de vendas imobiliárias.
Analise o pipeline de vendas e forneça 3-5 insights acionáveis.
Seja específico e prático nas recomendações.
Formato: lista numerada com insights concisos.`;

        const leadsData = leads || [];
        const leadsByStatus = {
          novo: leadsData.filter(l => (l as any).status === "novo").length,
          contatado: leadsData.filter(l => (l as any).status === "contatado").length,
          visita: leadsData.filter(l => (l as any).status === "visita_agendada").length,
          negociacao: leadsData.filter(l => (l as any).status === "negociacao").length,
          fechado: leadsData.filter(l => (l as any).status === "fechado").length,
          perdido: leadsData.filter(l => (l as any).status === "perdido").length,
        };
        
        userPrompt = `Analise este pipeline de vendas:
Total de leads: ${leadsData.length}
- Novos: ${leadsByStatus.novo}
- Contatados: ${leadsByStatus.contatado}
- Visitas agendadas: ${leadsByStatus.visita}
- Em negociação: ${leadsByStatus.negociacao}
- Fechados: ${leadsByStatus.fechado}
- Perdidos: ${leadsByStatus.perdido}

Forneça insights para melhorar a conversão.`;
        break;

      default:
        throw new Error(`Unknown type: ${type}`);
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limits exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required. Please add funds to continue using AI features." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const result = data.choices?.[0]?.message?.content?.trim() || "";

    return new Response(JSON.stringify({ result, type }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("AI assistant error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});