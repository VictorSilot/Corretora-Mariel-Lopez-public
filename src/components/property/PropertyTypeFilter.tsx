import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Home, Building, MapPinned, Store, Trees } from "lucide-react";

export type PropertyTypeValue = "all" | "casa" | "apartamento" | "terreno" | "comercial" | "rural";

interface PropertyTypeFilterProps {
  value: PropertyTypeValue;
  onChange: (value: PropertyTypeValue) => void;
  className?: string;
}

const propertyTypes: { value: PropertyTypeValue; label: string; icon: React.ElementType }[] = [
  { value: "all", label: "Todos os Tipos", icon: Home },
  { value: "casa", label: "Casa", icon: Home },
  { value: "apartamento", label: "Apartamento", icon: Building },
  { value: "terreno", label: "Terreno", icon: MapPinned },
  { value: "comercial", label: "Comercial", icon: Store },
  { value: "rural", label: "Rural / Fazenda", icon: Trees },
];

export function PropertyTypeFilter({ value, onChange, className }: PropertyTypeFilterProps) {
  const selectedType = propertyTypes.find((t) => t.value === value);
  const IconComponent = selectedType?.icon || Home;

  return (
    <div className={cn("space-y-2", className)}>
      <Label className="text-sm font-medium flex items-center gap-2">
        <IconComponent className="h-4 w-4 text-muted-foreground" />
        Tipo de Imóvel
      </Label>
      <Select value={value} onValueChange={(v) => onChange(v as PropertyTypeValue)}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Selecione o tipo" />
        </SelectTrigger>
        <SelectContent>
          {propertyTypes.map((type) => (
            <SelectItem key={type.value} value={type.value}>
              <span className="flex items-center gap-2">
                <type.icon className="h-4 w-4" />
                {type.label}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
