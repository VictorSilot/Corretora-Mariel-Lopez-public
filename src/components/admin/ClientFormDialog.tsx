import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Client, useUpsertClient } from "@/hooks/useRentals";
import { Loader2 } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  client?: Client | null;
}

export default function ClientFormDialog({ open, onOpenChange, client }: Props) {
  const upsert = useUpsertClient();
  const { register, handleSubmit, reset, setValue, watch } = useForm<Partial<Client>>();
  const clientType = watch("client_type") || "inquilino";

  useEffect(() => {
    if (open) {
      reset(client || { client_type: "inquilino", state: "MS" });
    }
  }, [open, client, reset]);

  const onSubmit = async (data: Partial<Client>) => {
    await upsert.mutateAsync({ ...data, id: client?.id });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-navy-900 border-navy-700 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{client ? "Editar Cliente" : "Novo Cliente"}</DialogTitle>
          <DialogDescription className="text-navy-400">Dados completos do cliente para contratos.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label>Nome completo *</Label>
              <Input {...register("full_name", { required: true })} className="bg-navy-800 border-navy-700" />
            </div>
            <div>
              <Label>Tipo de cliente</Label>
              <Select value={clientType} onValueChange={(v) => setValue("client_type", v)}>
                <SelectTrigger className="bg-navy-800 border-navy-700"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-navy-800 border-navy-700">
                  <SelectItem value="inquilino">Inquilino</SelectItem>
                  <SelectItem value="comprador">Comprador</SelectItem>
                  <SelectItem value="proprietario">Proprietário</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Telefone *</Label>
              <Input {...register("phone", { required: true })} className="bg-navy-800 border-navy-700" />
            </div>
            <div>
              <Label>WhatsApp</Label>
              <Input {...register("whatsapp")} className="bg-navy-800 border-navy-700" />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" {...register("email")} className="bg-navy-800 border-navy-700" />
            </div>
            <div>
              <Label>Tipo doc.</Label>
              <Select value={watch("document_type") || ""} onValueChange={(v) => setValue("document_type", v)}>
                <SelectTrigger className="bg-navy-800 border-navy-700"><SelectValue placeholder="CPF/CNPJ/RG" /></SelectTrigger>
                <SelectContent className="bg-navy-800 border-navy-700">
                  <SelectItem value="CPF">CPF</SelectItem>
                  <SelectItem value="CNPJ">CNPJ</SelectItem>
                  <SelectItem value="RG">RG</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Nº documento</Label>
              <Input {...register("document_number")} className="bg-navy-800 border-navy-700" />
            </div>
            <div>
              <Label>Data nascimento</Label>
              <Input type="date" {...register("birth_date")} className="bg-navy-800 border-navy-700" />
            </div>
            <div className="md:col-span-2">
              <Label>Endereço</Label>
              <Input {...register("address")} className="bg-navy-800 border-navy-700" />
            </div>
            <div>
              <Label>Cidade</Label>
              <Input {...register("city")} className="bg-navy-800 border-navy-700" />
            </div>
            <div>
              <Label>Estado</Label>
              <Input {...register("state")} className="bg-navy-800 border-navy-700" />
            </div>
            <div>
              <Label>CEP</Label>
              <Input {...register("zipcode")} className="bg-navy-800 border-navy-700" />
            </div>
            <div className="md:col-span-2">
              <Label>Observações</Label>
              <Textarea {...register("notes")} className="bg-navy-800 border-navy-700" />
            </div>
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
