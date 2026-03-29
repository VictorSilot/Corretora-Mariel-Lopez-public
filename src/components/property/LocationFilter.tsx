import { useMemo } from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { MapPin, Building2 } from "lucide-react";

interface LocationFilterProps {
  cities: string[];
  neighborhoods: { city: string; neighborhood: string }[];
  selectedCity: string;
  selectedNeighborhood: string;
  onCityChange: (city: string) => void;
  onNeighborhoodChange: (neighborhood: string) => void;
  className?: string;
}

export function LocationFilter({
  cities,
  neighborhoods,
  selectedCity,
  selectedNeighborhood,
  onCityChange,
  onNeighborhoodChange,
  className,
}: LocationFilterProps) {
  // Get neighborhoods for the selected city only
  const availableNeighborhoods = useMemo(() => {
    if (selectedCity === "all") {
      // Show all unique neighborhoods when no city is selected
      const uniqueNeighborhoods = [...new Set(neighborhoods.map((n) => n.neighborhood))];
      return uniqueNeighborhoods.filter(Boolean).sort();
    }
    return neighborhoods
      .filter((n) => n.city === selectedCity)
      .map((n) => n.neighborhood)
      .filter(Boolean)
      .sort();
  }, [selectedCity, neighborhoods]);

  const handleCityChange = (value: string) => {
    onCityChange(value);
    // Reset neighborhood when city changes
    if (value !== selectedCity) {
      onNeighborhoodChange("all");
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      {/* City Filter */}
      <div className="space-y-2">
        <Label className="text-sm font-medium flex items-center gap-2">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          Cidade
        </Label>
        <Select value={selectedCity} onValueChange={handleCityChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Todas as cidades" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as cidades</SelectItem>
            {cities.map((city) => (
              <SelectItem key={city} value={city}>
                {city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Neighborhood Filter */}
      <div className="space-y-2">
        <Label className="text-sm font-medium flex items-center gap-2">
          <Building2 className="h-4 w-4 text-muted-foreground" />
          Bairro
        </Label>
        <Select 
          value={selectedNeighborhood} 
          onValueChange={onNeighborhoodChange}
          disabled={availableNeighborhoods.length === 0}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Todos os bairros" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os bairros</SelectItem>
            {availableNeighborhoods.map((neighborhood) => (
              <SelectItem key={neighborhood} value={neighborhood}>
                {neighborhood}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
