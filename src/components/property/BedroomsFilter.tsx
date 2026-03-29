import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { BedDouble } from "lucide-react";

interface BedroomsFilterProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

const bedroomOptions = [
  { value: "all", label: "Qualquer" },
  { value: "1", label: "1+ Quarto" },
  { value: "2", label: "2+ Quartos" },
  { value: "3", label: "3+ Quartos" },
  { value: "4", label: "4+ Quartos" },
  { value: "5", label: "5+ Quartos" },
];

export function BedroomsFilter({ value, onChange, className }: BedroomsFilterProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label className="text-sm font-medium flex items-center gap-2">
        <BedDouble className="h-4 w-4 text-muted-foreground" />
        Quartos
      </Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Quartos" />
        </SelectTrigger>
        <SelectContent>
          {bedroomOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
