import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, Bed, Bath, Car, Maximize, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tables } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

// Aceita tanto dados da tabela completa quanto da view pública
type PublicProperty = Tables<"properties_public">;
type FullProperty = Tables<"properties">;

interface PropertyCardProps {
  property: PublicProperty | FullProperty;
}

const statusLabels: Record<string, { label: string; className: string }> = {
  disponivel: { label: "Disponível", className: "bg-green-500/10 text-green-600 border-green-500/20" },
  reservado: { label: "Reservado", className: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20" },
  vendido: { label: "Vendido", className: "bg-red-500/10 text-red-600 border-red-500/20" },
  alugado: { label: "Alugado", className: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
};

const typeLabels: Record<string, string> = {
  casa: "Casa",
  apartamento: "Apartamento",
  terreno: "Terreno",
  comercial: "Comercial",
  rural: "Rural",
};

const operationLabels: Record<string, { label: string; className: string }> = {
  venda: { label: "Venda", className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" },
  locacao: { label: "Locação", className: "bg-blue-500/10 text-blue-600 border-blue-500/30" },
  venda_e_locacao: { label: "Venda e Locação", className: "bg-purple-500/10 text-purple-600 border-purple-500/30" },
};

export function PropertyCard({ property }: PropertyCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsLoading(true);
    try {
      // Get or create session ID for anonymous favorites
      let sessionId = localStorage.getItem("session_id");
      if (!sessionId) {
        sessionId = crypto.randomUUID();
        localStorage.setItem("session_id", sessionId);
      }

      if (isFavorite) {
        await supabase
          .from("favorites")
          .delete()
          .eq("property_id", property.id)
          .eq("session_id", sessionId);
        setIsFavorite(false);
        toast({ title: "Removido dos favoritos" });
      } else {
        await supabase.from("favorites").insert({
          property_id: property.id,
          session_id: sessionId,
        });
        setIsFavorite(true);
        toast({ title: "Adicionado aos favoritos" });
      }
    } catch (error) {
      toast({ 
        title: "Erro ao atualizar favoritos", 
        variant: "destructive" 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const mainImage = property.images?.[0] || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80";
  const status = statusLabels[property.status] || statusLabels.disponivel;

  return (
    <Link to={`/imovel/${property.id}`}>
      <motion.div
        whileHover={{ y: -5 }}
        className="group bg-card rounded-2xl overflow-hidden shadow-elegant border border-border/50 hover:border-secondary/30 transition-all duration-300"
      >
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={mainImage}
            alt={property.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          
          {/* Badges */}
          <div className="absolute top-4 left-4 flex gap-2">
            <Badge className={`${status.className} border`}>
              {status.label}
            </Badge>
            {property.featured && (
              <Badge className="bg-secondary/90 text-secondary-foreground border-secondary">
                Destaque
              </Badge>
            )}
          </div>

          {/* Favorite Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleFavorite}
            disabled={isLoading}
            className={`absolute top-4 right-4 h-10 w-10 rounded-full backdrop-blur-md transition-all ${
              isFavorite 
                ? "bg-red-500 text-white hover:bg-red-600" 
                : "bg-white/20 text-white hover:bg-white/30"
            }`}
          >
            <Heart className={`h-5 w-5 ${isFavorite ? "fill-current" : ""}`} />
          </Button>

          {/* Price */}
          <div className="absolute bottom-4 left-4">
            <div className="text-2xl font-bold text-white">
              {formatPrice(property.price)}
            </div>
          </div>

          {/* Type and Operation Badges */}
          <div className="absolute bottom-4 right-4 flex flex-col gap-1 items-end">
            <Badge className={`${operationLabels[property.operation_type]?.className || operationLabels.venda.className} border text-xs`}>
              {operationLabels[property.operation_type]?.label || "Venda"}
            </Badge>
            <Badge variant="secondary" className="bg-white/90 text-foreground text-xs">
              {typeLabels[property.property_type] || property.property_type}
            </Badge>
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          <h3 className="font-semibold text-lg text-card-foreground mb-2 line-clamp-1 group-hover:text-secondary transition-colors">
            {property.title}
          </h3>
          
          <div className="flex items-center gap-1 text-muted-foreground text-sm mb-4">
            <MapPin className="h-4 w-4" />
            <span className="line-clamp-1">
              {property.neighborhood ? `${property.neighborhood}, ` : ""}
              {property.city} - {property.state}
            </span>
          </div>

          {/* Features */}
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            {property.bedrooms && (
              <div className="flex items-center gap-1.5">
                <Bed className="h-4 w-4" />
                <span>{property.bedrooms}</span>
              </div>
            )}
            {property.bathrooms && (
              <div className="flex items-center gap-1.5">
                <Bath className="h-4 w-4" />
                <span>{property.bathrooms}</span>
              </div>
            )}
            {property.parking_spots && (
              <div className="flex items-center gap-1.5">
                <Car className="h-4 w-4" />
                <span>{property.parking_spots}</span>
              </div>
            )}
            {property.area_total && (
              <div className="flex items-center gap-1.5">
                <Maximize className="h-4 w-4" />
                <span>{property.area_total}m²</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
