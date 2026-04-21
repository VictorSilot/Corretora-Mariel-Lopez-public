import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RentalPayment, useUpdatePayment } from "@/hooks/useRentals";
import { Loader2 } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  payment: RentalPayment | null;
}

export default function PaymentFormDialog({ open, onOpenChange, payment }: Props) {
  const update = useUpdatePayment();
  const { register, handleSubmit, reset, setValue, watch } = useForm<any>();

  useEffect(() => {
    if (open && payment) {
      reset({
        ...payment,
        paid_at: payment.paid_at || new Date().toISOString().slice(0, 10),
      });
    }
  }, [open, payment, reset]);

  if (!payment) return null;

  const onSubmit = async (data: any) => {
    const status = data.status;
    const paid = Number(data.paid_amount || 0);
    await update.mutateAsync({
      id: payment.id,
      status,
      paid_amount: paid,
      paid_at: status === "pago" || status === "parcial" ? data.paid_at : null,
      payment_method: data.payment_method || null,
      notes: data.notes || null,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-navy-900 border-navy-700 text-white max-w-md">
        <DialogHeader>
          <DialogTitle>Registrar Pagamento</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="text-sm text-navy-400">
            Mês: <span className="text-white font-medium">{new Date(payment.reference_month).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</span>
          </div>
          <div className="text-sm text-navy-400">
            Vencimento: <span className="text-white">{new Date(payment.due_date).toLocaleDateString("pt-BR")}</span> · Valor: <span className="text-gold-500 font-bold">R$ {Number(payment.amount).toFixed(2)}</span>
          </div>
          <div>
            <Label>Status</Label>
            <Select value={watch("status") || "pendente"} onValueChange={(v) => setValue("status", v)}>
              <SelectTrigger className="bg-navy-800 border-navy-700"><SelectValue /></SelectTrigger>
              <SelectContent className="bg-navy-800 border-navy-700">
                <SelectItem value="pendente">Pendente</SelectItem>
                <SelectItem value="pago">Pago</SelectItem>
                <SelectItem value="parcial">Parcial</SelectItem>
                <SelectItem value="atrasado">Atrasado</SelectItem>
                <SelectItem value="cancelado">Cancelado</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Valor pago (R$)</Label>
              <Input type="number" step="0.01" {...register("paid_amount")} className="bg-navy-800 border-navy-700" />
            </div>
            <div>
              <Label>Data pagamento</Label>
              <Input type="date" {...register("paid_at")} className="bg-navy-800 border-navy-700" />
            </div>
          </div>
          <div>
            <Label>Método</Label>
            <Select value={watch("payment_method") || ""} onValueChange={(v) => setValue("payment_method", v)}>
              <SelectTrigger className="bg-navy-800 border-navy-700"><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent className="bg-navy-800 border-navy-700">
                <SelectItem value="pix">PIX</SelectItem>
                <SelectItem value="dinheiro">Dinheiro</SelectItem>
                <SelectItem value="transferencia">Transferência</SelectItem>
                <SelectItem value="boleto">Boleto</SelectItem>
                <SelectItem value="cartao">Cartão</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Observações</Label>
            <Textarea {...register("notes")} className="bg-navy-800 border-navy-700" />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={update.isPending} className="bg-gold-500 hover:bg-gold-600 text-navy-900">
              {update.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Salvar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
