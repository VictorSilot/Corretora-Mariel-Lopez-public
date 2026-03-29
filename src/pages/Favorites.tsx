import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PropertyCard } from "@/components/property/PropertyCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export default function Favorites() {
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    const id = localStorage.getItem("session_id");
    setSessionId(id);
  }, []);

  const { data: favorites, isLoading } = useQuery({
    queryKey: ["favorites", sessionId],
    queryFn: async () => {
      if (!sessionId) return [];
      
      const { data, error } = await supabase
        .from("favorites")
        .select(`
          id,
          property:properties(*)
        `)
        .eq("session_id", sessionId);

      if (error) throw error;
      return data;
    },
    enabled: !!sessionId,
  });

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-primary py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-secondary/20 mb-6">
              <Heart className="h-8 w-8 text-secondary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-primary-foreground mb-4">
              Meus <span className="text-gradient-gold">Favoritos</span>
            </h1>
            <p className="text-primary-foreground/70 max-w-2xl mx-auto">
              Imóveis que você salvou para ver depois.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="h-64 w-full rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : favorites && favorites.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.map((fav, index) => (
                <motion.div
                  key={fav.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  {fav.property && <PropertyCard property={fav.property} />}
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <Heart className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Nenhum favorito ainda</h3>
              <p className="text-muted-foreground mb-6">
                Explore nossos imóveis e salve seus favoritos clicando no coração.
              </p>
              <Link to="/imoveis">
                <Button>Ver Imóveis</Button>
              </Link>
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
