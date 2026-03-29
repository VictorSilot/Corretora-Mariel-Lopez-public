import { useMemo } from "react";
import { X, SlidersHorizontal, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { PriceRangeFilter } from "./PriceRangeFilter";
import { LocationFilter } from "./LocationFilter";
import { PropertyTypeFilter, PropertyTypeValue } from "./PropertyTypeFilter";
import { BedroomsFilter } from "./BedroomsFilter";

interface Property {
  id: string;
  price: number;
  city: string;
  neighborhood: string | null;
}

export interface PropertyFiltersState {
  propertyType: PropertyTypeValue;
  priceRange: [number, number];
  city: string;
  neighborhood: string;
  bedrooms: string;
}

interface PropertyFiltersProps {
  properties: Property[];
  filters: PropertyFiltersState;
  onFiltersChange: (filters: PropertyFiltersState) => void;
  onClearFilters: () => void;
  className?: string;
}

export function PropertyFilters({
  properties,
  filters,
  onFiltersChange,
  onClearFilters,
  className,
}: PropertyFiltersProps) {
  // Calculate price bounds from actual properties
  const { minPrice, maxPrice } = useMemo(() => {
    if (!properties.length) return { minPrice: 0, maxPrice: 10000000 };
    const prices = properties.map((p) => p.price).filter(Boolean);
    return {
      minPrice: Math.min(...prices, 0),
      maxPrice: Math.max(...prices, 10000000),
    };
  }, [properties]);

  // Get unique cities from properties
  const cities = useMemo(() => {
    const uniqueCities = [...new Set(properties.map((p) => p.city))];
    return uniqueCities.filter(Boolean).sort();
  }, [properties]);

  // Get city-neighborhood pairs
  const neighborhoods = useMemo(() => {
    return properties
      .filter((p) => p.neighborhood)
      .map((p) => ({ city: p.city, neighborhood: p.neighborhood! }));
  }, [properties]);

  // Count active filters
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.propertyType !== "all") count++;
    if (filters.priceRange[0] > minPrice || filters.priceRange[1] < maxPrice) count++;
    if (filters.city !== "all") count++;
    if (filters.neighborhood !== "all") count++;
    if (filters.bedrooms !== "all") count++;
    return count;
  }, [filters, minPrice, maxPrice]);

  const hasActiveFilters = activeFilterCount > 0;

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5" />
          Filtros
          {hasActiveFilters && (
            <Badge variant="secondary" className="ml-1">
              {activeFilterCount}
            </Badge>
          )}
        </h3>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="h-8 text-xs hover:bg-destructive/10 hover:text-destructive"
          >
            <X className="h-3 w-3 mr-1" />
            Limpar
          </Button>
        )}
      </div>

      <Separator />

      {/* Property Type */}
      <PropertyTypeFilter
        value={filters.propertyType}
        onChange={(value) => onFiltersChange({ ...filters, propertyType: value })}
      />

      <Separator />

      {/* Price Range */}
      <PriceRangeFilter
        minPrice={minPrice}
        maxPrice={maxPrice}
        value={filters.priceRange}
        onChange={(value) => onFiltersChange({ ...filters, priceRange: value })}
      />

      <Separator />

      {/* Location */}
      <LocationFilter
        cities={cities}
        neighborhoods={neighborhoods}
        selectedCity={filters.city}
        selectedNeighborhood={filters.neighborhood}
        onCityChange={(city) => onFiltersChange({ ...filters, city, neighborhood: "all" })}
        onNeighborhoodChange={(neighborhood) => onFiltersChange({ ...filters, neighborhood })}
      />

      <Separator />

      {/* Bedrooms */}
      <BedroomsFilter
        value={filters.bedrooms}
        onChange={(value) => onFiltersChange({ ...filters, bedrooms: value })}
      />

      {/* Clear All Button */}
      {hasActiveFilters && (
        <>
          <Separator />
          <Button
            variant="outline"
            onClick={onClearFilters}
            className="w-full"
          >
            <X className="h-4 w-4 mr-2" />
            Limpar Todos os Filtros
          </Button>
        </>
      )}
    </div>
  );
}
