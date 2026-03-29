import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import { Home, Key, Shuffle } from "lucide-react";

export type OperationFilterValue = "all" | "venda" | "locacao" | "venda_e_locacao";

interface OperationTypeFilterProps {
  value: OperationFilterValue;
  onChange: (value: OperationFilterValue) => void;
  className?: string;
}

const filterOptions = [
  { value: "all" as const, label: "Todos", icon: null },
  { value: "venda" as const, label: "Venda", icon: Home, color: "text-emerald-500" },
  { value: "locacao" as const, label: "Locação", icon: Key, color: "text-blue-500" },
  { value: "venda_e_locacao" as const, label: "Venda e Locação", icon: Shuffle, color: "text-purple-500" },
];

export function OperationTypeFilter({ value, onChange, className }: OperationTypeFilterProps) {
  return (
    <ToggleGroup
      type="single"
      value={value}
      onValueChange={(val) => {
        if (val) onChange(val as OperationFilterValue);
      }}
      className={cn("flex flex-wrap justify-start gap-2", className)}
    >
      {filterOptions.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          aria-label={option.label}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-200",
            "data-[state=off]:bg-background data-[state=off]:border-border data-[state=off]:text-muted-foreground",
            "data-[state=on]:border-secondary data-[state=on]:bg-secondary/10 data-[state=on]:text-secondary",
            "hover:bg-muted/50 hover:border-secondary/50",
            "text-sm font-medium"
          )}
        >
          {option.icon && (
            <option.icon
              className={cn(
                "h-4 w-4",
                value === option.value ? option.color : "text-muted-foreground"
              )}
            />
          )}
          <span>{option.label}</span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
