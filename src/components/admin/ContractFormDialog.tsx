import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RentalContract, useClients, useUpsertContract } from "@/hooks/useRentals";
import { useRentalProperties } from "@/hooks/useRentals";
import { Loader2 } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  contract?: RentalContract | null;
  defaultPropertyId?: string;
}

export default function ContractFormDialog({ open, onOpenChange, contract, defaultPropertyId }: Props) {
  const upsert = useUpsertContract();
  const { data: clients = [] } = useClients();
  const { data: properties = [] } = useRentalProperties();
  const { register, handleSubmit, reset, setValue, watch } = useForm<any>();

  useEffect(() => {
    if (open) {
      reset(contract || {
        property_id: defaultPropertyId || "",
        status: "ativo",
        due_day: 5,
        deposit_amount: 0,
        start_date: new Date().toISOString().slice(0, 10),
      });
    }
  }, [open, contract, defaultPropertyId, reset]);

  const onSubmit = async (data: any) => {
    await upsert.mutateAsync({
      ...data,
      id: contract?.id,
      monthly_rent: Number(data.monthly_rent),
      due_day: Number(data.due_day),
      deposit_amount: Number(data.deposit_amount || 0),
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-navy-900 border-navy-700 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{contract ? "Editar Contrato" : "Novo Contrato de Locação"}</DialogTitle>
          <DialogDescription className="text-navy-400">Vincule um inquilino a um imóvel.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label>Imóvel *</Label>
            <Select value={watch("property_id") || ""} onValueChange={(v) => setValue("property_id", v)}>
              <SelectTrigger className="bg-navy-800 border-navy-700"><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent className="bg-navy-800 border-navy-700 max-h-72">
                {properties.map((p: any) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.internal_code ? `[${p.internal_code}] ` : ""}{p.title} — {p.city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Inquilino (Cliente) *</Label>
            <Select value={watch("client_id") || ""} onValueChange={(v) => setValue("client_id", v)}>
              <SelectTrigger className="bg-navy-800 border-navy-700"><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent className="bg-navy-800 border-navy-700 max-h-72">
                {clients.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.full_name} — {c.phone}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Início *</Label>
              <Input type="date" {...register("start_date", { required: true })} className="bg-navy-800 border-navy-700" />
            </div>
            <div>
              <Label>Fim previsto</Label>
              <Input type="date" {...register("end_date")} className="bg-navy-800 border-navy-700" />
            </div>
            <div>
              <Label>Aluguel mensal (R$) *</Label>
              <Input type="number" step="0.01" {...register("monthly_rent", { required: true })} className="bg-navy-800 border-navy-700" />
            </div>
            <div>
              <Label>Dia vencimento *</Label>
              <Input type="number" min={1} max={31} {...register("due_day", { required: true })} className="bg-navy-800 border-navy-700" />
            </div>
            <div>
              <Label>Caução (R$)</Label>
              <Input type="number" step="0.01" {...register("deposit_amount")} className="bg-navy-800 border-navy-700" />
            </div>
            <div>
              <Label>Status</Label>
              <Select value={watch("status") || "ativo"} onValueChange={(v) => setValue("status", v)}>
                <SelectTrigger className="bg-navy-800 border-navy-700"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-navy-800 border-navy-700">
                  <SelectItem value="ativo">Ativo</SelectItem>
                  <SelectItem value="encerrado">Encerrado</SelectItem>
                  <SelectItem value="cancelado">Cancelado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label>Observações</Label>
            <Textarea {...register("notes")} className="bg-navy-800 border-navy-700" />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={upsert.isPending} className="bg-gold-500 hover:bg-gold-600 text-navy-900">
              {upsert.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Salvar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
