import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PropertyCard } from "@/components/property/PropertyCard";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";

export function FeaturedProperties() {
  const { data: properties, isLoading } = useQuery({
    queryKey: ["featured-properties-smart"],
    queryFn: async () => {
      const LIMIT = 6;

      // 1) Imóveis marcados manualmente como destaque (prioridade do admin/corretor)
      const { data: manualFeatured, error: featErr } = await supabase
        .from("properties_public")
        .select("*")
        .eq("featured", true)
        .eq("status", "disponivel")
        .limit(LIMIT);
      if (featErr) throw featErr;

      const result = [...(manualFeatured || [])];
      if (result.length >= LIMIT) return result.slice(0, LIMIT);

      // 2) Completar com os mais visualizados (últimos 30 dias)
      const { data: topViewed, error: viewErr } = await supabase.rpc(
        "get_most_viewed_properties",
        { _days: 30, _limit: LIMIT * 2 }
      );
      if (viewErr) throw viewErr;

      const existingIds = new Set(result.map((p: any) => p.id));
      const extraIds = (topViewed || [])
        .map((r: any) => r.property_id)
        .filter((id: string) => !existingIds.has(id));

      if (extraIds.length > 0) {
        const { data: extras, error: extrasErr } = await supabase
          .from("properties_public")
          .select("*")
          .in("id", extraIds)
          .eq("status", "disponivel");
        if (extrasErr) throw extrasErr;

        // preservar ordem por views
        const ordered = extraIds
          .map((id: string) => extras?.find((e: any) => e.id === id))
          .filter(Boolean);
        result.push(...ordered);
      }

      // 3) Se ainda faltarem, completar com os mais recentes
      if (result.length < LIMIT) {
        const have = new Set(result.map((p: any) => p.id));
        const { data: recent, error: recErr } = await supabase
          .from("properties_public")
          .select("*")
          .eq("status", "disponivel")
          .order("created_at", { ascending: false })
          .limit(LIMIT);
        if (recErr) throw recErr;
        for (const p of recent || []) {
          if (result.length >= LIMIT) break;
          if (!have.has(p.id)) result.push(p);
        }
      }

      return result.slice(0, LIMIT);
    },
  });

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-secondary font-medium text-sm uppercase tracking-wider">
              Destaques
            </span>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mt-2">
              Imóveis em <span className="text-gradient-gold">Destaque</span>
            </h2>
            <p className="text-muted-foreground mt-3 max-w-md">
              Selecionamos os melhores imóveis para você. Confira nossas opções exclusivas.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Link to="/imoveis">
              <Button variant="outline" className="group">
                Ver Todos
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </motion.div>
        </div>

        {/* Properties Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-64 w-full rounded-xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))
          ) : properties && properties.length > 0 ? (
            properties.map((property, index) => (
              <motion.div
                key={property.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <PropertyCard property={property} />
              </motion.div>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-muted-foreground">
                Nenhum imóvel em destaque no momento.
              </p>
              <Link to="/imoveis" className="mt-4 inline-block">
                <Button>Ver Todos os Imóveis</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
