import { useState, useEffect, useCallback } from "react";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface PriceRangeFilterProps {
  minPrice: number;
  maxPrice: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  className?: string;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function parseCurrency(value: string): number {
  const cleaned = value.replace(/[^\d]/g, "");
  return parseInt(cleaned, 10) || 0;
}

export function PriceRangeFilter({
  minPrice,
  maxPrice,
  value,
  onChange,
  className,
}: PriceRangeFilterProps) {
  const [localMin, setLocalMin] = useState(formatCurrency(value[0]));
  const [localMax, setLocalMax] = useState(formatCurrency(value[1]));

  useEffect(() => {
    setLocalMin(formatCurrency(value[0]));
    setLocalMax(formatCurrency(value[1]));
  }, [value]);

  const handleSliderChange = useCallback(
    (newValue: number[]) => {
      onChange([newValue[0], newValue[1]]);
    },
    [onChange]
  );

  const handleMinInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    setLocalMin(rawValue);
  };

  const handleMaxInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    setLocalMax(rawValue);
  };

  const handleMinBlur = () => {
    let parsed = parseCurrency(localMin);
    parsed = Math.max(minPrice, Math.min(parsed, value[1]));
    setLocalMin(formatCurrency(parsed));
    onChange([parsed, value[1]]);
  };

  const handleMaxBlur = () => {
    let parsed = parseCurrency(localMax);
    parsed = Math.max(value[0], Math.min(parsed, maxPrice));
    setLocalMax(formatCurrency(parsed));
    onChange([value[0], parsed]);
  };

  return (
    <div className={cn("space-y-4", className)}>
      <Label className="text-sm font-medium">Faixa de Preço</Label>
      
      <div className="px-2 pt-2 pb-4">
        <Slider
          value={value}
          onValueChange={handleSliderChange}
          min={minPrice}
          max={maxPrice}
          step={10000}
          minStepsBetweenThumbs={1}
          className="w-full"
        />
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Mínimo</Label>
          <Input
            value={localMin}
            onChange={handleMinInputChange}
            onBlur={handleMinBlur}
            placeholder="R$ 0"
            className="text-sm h-9"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Máximo</Label>
          <Input
            value={localMax}
            onChange={handleMaxInputChange}
            onBlur={handleMaxBlur}
            placeholder="R$ 10.000.000"
            className="text-sm h-9"
          />
        </div>
      </div>
    </div>
  );
}
