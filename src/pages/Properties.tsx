import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, Building } from "lucide-react";
import { OperationTypeFilter, OperationFilterValue } from "@/components/property/OperationTypeFilter";
import { PropertyFilters, PropertyFiltersState } from "@/components/property/PropertyFilters";
import { PropertyTypeValue } from "@/components/property/PropertyTypeFilter";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PropertyCard } from "@/components/property/PropertyCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const DEFAULT_MAX_PRICE = 10000000;

export default function Properties() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [operationType, setOperationType] = useState<OperationFilterValue>(
    (searchParams.get("operation") as OperationFilterValue) || "all"
  );
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  // Advanced filters state
  const [filters, setFilters] = useState<PropertyFiltersState>({
    propertyType: (searchParams.get("type") as PropertyTypeValue) || "all",
    priceRange: [0, DEFAULT_MAX_PRICE],
    city: "all",
    neighborhood: "all",
    bedrooms: "all",
  });

  const { data: properties, isLoading } = useQuery({
    queryKey: ["properties"],
    queryFn: async () => {
      // Usa view pública que não expõe dados sensíveis de proprietários
      const { data, error } = await supabase
        .from("properties_public")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  // Calculate actual price range from properties
  const priceRange = useMemo(() => {
    if (!properties?.length) return { min: 0, max: DEFAULT_MAX_PRICE };
    const prices = properties.map((p) => p.price).filter(Boolean);
    return {
      min: Math.min(...prices, 0),
      max: Math.max(...prices, DEFAULT_MAX_PRICE),
    };
  }, [properties]);

  // Apply all filters
  const filteredProperties = useMemo(() => {
    if (!properties) return [];

    return properties.filter((property) => {
      // Search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          property.title.toLowerCase().includes(query) ||
          property.city.toLowerCase().includes(query) ||
          property.neighborhood?.toLowerCase().includes(query) ||
          property.address.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      // Property type
      if (filters.propertyType !== "all" && property.property_type !== filters.propertyType) {
        return false;
      }

      // Operation type filter with inclusive logic
      if (operationType !== "all") {
        const propOpType = property.operation_type;
        if (operationType === "venda") {
          if (propOpType !== "venda" && propOpType !== "venda_e_locacao") return false;
        } else if (operationType === "locacao") {
          if (propOpType !== "locacao" && propOpType !== "venda_e_locacao") return false;
        } else if (operationType === "venda_e_locacao") {
          if (propOpType !== "venda_e_locacao") return false;
        }
      }

      // Price range
      if (filters.priceRange[0] > 0 || filters.priceRange[1] < priceRange.max) {
        if (property.price < filters.priceRange[0] || property.price > filters.priceRange[1]) {
          return false;
        }
      }

      // City filter
      if (filters.city !== "all" && property.city !== filters.city) {
        return false;
      }

      // Neighborhood filter
      if (filters.neighborhood !== "all" && property.neighborhood !== filters.neighborhood) {
        return false;
      }

      // Bedrooms
      if (filters.bedrooms !== "all") {
        const minBedrooms = parseInt(filters.bedrooms);
        if (!property.bedrooms || property.bedrooms < minBedrooms) return false;
      }

      return true;
    });
  }, [properties, searchQuery, filters, operationType, priceRange.max]);

  const clearFilters = () => {
    setSearchQuery("");
    setOperationType("all");
    setFilters({
      propertyType: "all",
      priceRange: [0, priceRange.max],
      city: "all",
      neighborhood: "all",
      bedrooms: "all",
    });
    setSearchParams({});
  };

  // Count active filters
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (searchQuery) count++;
    if (operationType !== "all") count++;
    if (filters.propertyType !== "all") count++;
    if (filters.priceRange[0] > 0 || filters.priceRange[1] < priceRange.max) count++;
    if (filters.city !== "all") count++;
    if (filters.neighborhood !== "all") count++;
    if (filters.bedrooms !== "all") count++;
    return count;
  }, [searchQuery, operationType, filters, priceRange.max]);

  const hasActiveFilters = activeFilterCount > 0;

  const FiltersContent = () => (
    <PropertyFilters
      properties={properties || []}
      filters={filters}
      onFiltersChange={setFilters}
      onClearFilters={clearFilters}
    />
  );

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
            <h1 className="text-3xl md:text-4xl font-display font-bold text-primary-foreground mb-4">
              Encontre seu <span className="text-gradient-gold">Imóvel Ideal</span>
            </h1>
            <p className="text-primary-foreground/70 max-w-2xl mx-auto mb-8">
              Explore nossa seleção de imóveis exclusivos e encontre o lar perfeito para você.
            </p>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto glass rounded-xl p-2 flex gap-2">
              <div className="flex-1 flex items-center gap-3 px-4">
                <Search className="h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Buscar por cidade, bairro ou título..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="border-0 bg-transparent focus-visible:ring-0"
                />
              </div>
              <Sheet open={isFiltersOpen} onOpenChange={setIsFiltersOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="md:hidden relative">
                    <SlidersHorizontal className="h-5 w-5" />
                    {hasActiveFilters && (
                      <Badge
                        variant="destructive"
                        className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs"
                      >
                        {activeFilterCount}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent className="overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle>Filtros</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6">
                    <FiltersContent />
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Operation Type Filter */}
      <section className="py-6 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <OperationTypeFilter
              value={operationType}
              onChange={setOperationType}
              className="justify-center"
            />
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex gap-8">
            {/* Sidebar Filters - Desktop */}
            <aside className="hidden md:block w-72 flex-shrink-0">
              <div className="sticky top-24 bg-card rounded-xl p-6 border border-border/50 shadow-elegant max-h-[calc(100vh-8rem)] overflow-y-auto">
                <FiltersContent />
              </div>
            </aside>

            {/* Properties Grid */}
            <div className="flex-1">
              {/* Results Header */}
              <div className="flex items-center justify-between mb-6">
                <p className="text-muted-foreground">
                  {isLoading ? (
                    "Carregando..."
                  ) : (
                    <>
                      <span className="font-semibold text-foreground">
                        {filteredProperties.length}
                      </span>{" "}
                      imóveis encontrados
                      {hasActiveFilters && (
                        <span className="text-sm ml-2">
                          ({activeFilterCount} {activeFilterCount === 1 ? "filtro ativo" : "filtros ativos"})
                        </span>
                      )}
                    </>
                  )}
                </p>
                {hasActiveFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="text-sm"
                  >
                    Limpar filtros
                  </Button>
                )}
              </div>

              {/* Grid */}
              {isLoading ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="space-y-4">
                      <Skeleton className="h-64 w-full rounded-xl" />
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                  ))}
                </div>
              ) : filteredProperties.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredProperties.map((property, index) => (
                    <motion.div
                      key={property.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <PropertyCard property={property} />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <Building className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Nenhum imóvel encontrado</h3>
                  <p className="text-muted-foreground mb-6">
                    Tente ajustar os filtros para encontrar mais resultados.
                  </p>
                  <Button onClick={clearFilters}>Limpar Filtros</Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
