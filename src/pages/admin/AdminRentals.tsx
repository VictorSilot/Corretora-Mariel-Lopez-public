import { useState, useMemo } from "react";
import { Plus, Home, Users, FileText, Wallet, Search, Edit, Trash2, MapPin, Phone, Mail, RefreshCw, CheckCircle2, AlertCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AdminLayout from "@/components/admin/AdminLayout";
import ClientFormDialog from "@/components/admin/ClientFormDialog";
import ContractFormDialog from "@/components/admin/ContractFormDialog";
import PaymentFormDialog from "@/components/admin/PaymentFormDialog";
import { useClients, useDeleteClient, useRentalContracts, useRentalProperties, useRentalPayments, useGenerateNextPayment, useDeleteContract, Client, RentalContract, RentalPayment } from "@/hooks/useRentals";

const formatBRL = (n: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n);
const formatDate = (s: string) => new Date(s).toLocaleDateString("pt-BR");

const paymentStatusConfig: Record<string, { label: string; className: string; icon: any }> = {
  pago: { label: "Pago", className: "bg-green-500/20 text-green-400", icon: CheckCircle2 },
  pendente: { label: "Pendente", className: "bg-yellow-500/20 text-yellow-400", icon: Clock },
  atrasado: { label: "Atrasado", className: "bg-red-500/20 text-red-400", icon: AlertCircle },
  parcial: { label: "Parcial", className: "bg-orange-500/20 text-orange-400", icon: Clock },
  cancelado: { label: "Cancelado", className: "bg-navy-700 text-navy-400", icon: AlertCircle },
};

export default function AdminRentals() {
  const [tab, setTab] = useState("imoveis");
  const [search, setSearch] = useState("");

  // Dialogs
  const [clientDialog, setClientDialog] = useState<{ open: boolean; client: Client | null }>({ open: false, client: null });
  const [contractDialog, setContractDialog] = useState<{ open: boolean; contract: RentalContract | null; defaultPropertyId?: string }>({ open: false, contract: null });
  const [paymentDialog, setPaymentDialog] = useState<{ open: boolean; payment: RentalPayment | null }>({ open: false, payment: null });

  const { data: properties = [] } = useRentalProperties();
  const { data: clients = [] } = useClients();
  const { data: contracts = [] } = useRentalContracts();
  const { data: payments = [], refetch: refetchPayments } = useRentalPayments();
  const generateNext = useGenerateNextPayment();
  const deleteClient = useDeleteClient();
  const deleteContract = useDeleteContract();

  const filteredProps = useMemo(() => properties.filter((p: any) =>
    !search || p.title?.toLowerCase().includes(search.toLowerCase()) || p.city?.toLowerCase().includes(search.toLowerCase()) || p.internal_code?.toLowerCase().includes(search.toLowerCase())
  ), [properties, search]);

  const filteredClients = useMemo(() => clients.filter(c =>
    !search || c.full_name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search) || (c.email || "").toLowerCase().includes(search.toLowerCase())
  ), [clients, search]);

  const contractsByProperty = useMemo(() => {
    const map = new Map<string, RentalContract[]>();
    contracts.forEach(c => {
      const arr = map.get(c.property_id) || [];
      arr.push(c);
      map.set(c.property_id, arr);
    });
    return map;
  }, [contracts]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold text-white">Locações</h1>
            <p className="text-navy-400">Gestão de imóveis para alugar, contratos, pagamentos e inquilinos.</p>
          </div>
        </div>

        {/* Resumen */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-navy-900 border-navy-800">
            <CardContent className="p-4">
              <p className="text-xs text-navy-400">Imóveis p/ locação</p>
              <p className="text-2xl font-bold text-white">{properties.length}</p>
            </CardContent>
          </Card>
          <Card className="bg-navy-900 border-navy-800">
            <CardContent className="p-4">
              <p className="text-xs text-navy-400">Contratos ativos</p>
              <p className="text-2xl font-bold text-white">{contracts.filter(c => c.status === "ativo").length}</p>
            </CardContent>
          </Card>
          <Card className="bg-navy-900 border-navy-800">
            <CardContent className="p-4">
              <p className="text-xs text-navy-400">Pagos atrasados</p>
              <p className="text-2xl font-bold text-red-400">{payments.filter(p => p.status === "atrasado").length}</p>
            </CardContent>
          </Card>
          <Card className="bg-navy-900 border-navy-800">
            <CardContent className="p-4">
              <p className="text-xs text-navy-400">Receita do mês (paga)</p>
              <p className="text-xl font-bold text-green-400">{formatBRL(payments.filter(p => p.status === "pago" && new Date(p.paid_at || p.due_date).getMonth() === new Date().getMonth()).reduce((s, p) => s + Number(p.paid_amount || 0), 0))}</p>
            </CardContent>
          </Card>
        </div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="bg-navy-900 border border-navy-800">
            <TabsTrigger value="imoveis" className="data-[state=active]:bg-gold-500 data-[state=active]:text-navy-900"><Home className="w-4 h-4 mr-2" />Imóveis</TabsTrigger>
            <TabsTrigger value="contratos" className="data-[state=active]:bg-gold-500 data-[state=active]:text-navy-900"><FileText className="w-4 h-4 mr-2" />Contratos</TabsTrigger>
            <TabsTrigger value="pagamentos" className="data-[state=active]:bg-gold-500 data-[state=active]:text-navy-900"><Wallet className="w-4 h-4 mr-2" />Pagamentos</TabsTrigger>
            <TabsTrigger value="clientes" className="data-[state=active]:bg-gold-500 data-[state=active]:text-navy-900"><Users className="w-4 h-4 mr-2" />Clientes</TabsTrigger>
          </TabsList>

          {/* Filtro */}
          <div className="my-4 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-500" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar..." className="pl-9 bg-navy-900 border-navy-700 text-white" />
          </div>

          {/* IMÓVEIS */}
          <TabsContent value="imoveis" className="space-y-3">
            {filteredProps.length === 0 ? (
              <Card className="bg-navy-900 border-navy-800"><CardContent className="py-12 text-center text-navy-400">Nenhum imóvel marcado para locação. Edite um imóvel e marque "Locação" ou "Venda e Locação".</CardContent></Card>
            ) : filteredProps.map((p: any) => {
              const props = contractsByProperty.get(p.id) || [];
              const active = props.find(c => c.status === "ativo");
              return (
                <Card key={p.id} className="bg-navy-900 border-navy-800">
                  <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                      <img src={p.images?.[0] || "/placeholder.svg"} alt={p.title} className="w-full md:w-32 h-24 object-cover rounded-lg" />
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs text-navy-500">{p.internal_code}</p>
                            <h3 className="font-medium text-white">{p.title}</h3>
                            <p className="text-sm text-navy-400 flex items-center gap-1"><MapPin className="w-3 h-3" />{p.neighborhood ? `${p.neighborhood}, ` : ""}{p.city}</p>
                            <p className="text-gold-500 font-bold mt-1">{formatBRL(Number(p.price))}/mês</p>
                          </div>
                          <div className="flex flex-col gap-1 items-end">
                            <Badge className={p.operation_type === "venda_e_locacao" ? "bg-blue-500/20 text-blue-400" : "bg-purple-500/20 text-purple-400"}>
                              {p.operation_type === "venda_e_locacao" ? "Venda e Locação" : "Locação"}
                            </Badge>
                            {active ? (
                              <Badge className="bg-orange-500/20 text-orange-400">Ocupado</Badge>
                            ) : (
                              <Badge className="bg-green-500/20 text-green-400">Disponível</Badge>
                            )}
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2 pt-3 border-t border-navy-800">
                          {active && active.client ? (
                            <div className="flex items-center gap-2 text-sm text-navy-300">
                              <Users className="w-4 h-4 text-gold-500" />
                              <span className="font-medium text-white">{active.client.full_name}</span>
                              <span className="text-navy-500">·</span>
                              <span>{active.client.phone}</span>
                              <span className="text-navy-500">·</span>
                              <span>desde {formatDate(active.start_date)}</span>
                            </div>
                          ) : (
                            <span className="text-sm text-navy-500">Sem inquilino vinculado</span>
                          )}
                          <div className="ml-auto flex gap-2">
                            {!active && (
                              <Button size="sm" className="bg-gold-500 hover:bg-gold-600 text-navy-900" onClick={() => setContractDialog({ open: true, contract: null, defaultPropertyId: p.id })}>
                                <Plus className="w-3 h-3 mr-1" />Vincular inquilino
                              </Button>
                            )}
                            {active && (
                              <Button size="sm" variant="outline" className="border-navy-700 text-navy-200" onClick={() => setContractDialog({ open: true, contract: active })}>
                                <Edit className="w-3 h-3 mr-1" />Contrato
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </TabsContent>

          {/* CONTRATOS */}
          <TabsContent value="contratos" className="space-y-3">
            <div className="flex justify-end">
              <Button className="bg-gold-500 hover:bg-gold-600 text-navy-900" onClick={() => setContractDialog({ open: true, contract: null })}>
                <Plus className="w-4 h-4 mr-2" />Novo Contrato
              </Button>
            </div>
            <Card className="bg-navy-900 border-navy-800">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-navy-800 hover:bg-transparent">
                      <TableHead className="text-navy-400">Imóvel</TableHead>
                      <TableHead className="text-navy-400">Inquilino</TableHead>
                      <TableHead className="text-navy-400">Período</TableHead>
                      <TableHead className="text-navy-400">Aluguel</TableHead>
                      <TableHead className="text-navy-400">Venc.</TableHead>
                      <TableHead className="text-navy-400">Status</TableHead>
                      <TableHead className="text-navy-400 text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {contracts.length === 0 ? (
                      <TableRow><TableCell colSpan={7} className="text-center text-navy-500 py-8">Nenhum contrato cadastrado.</TableCell></TableRow>
                    ) : contracts.map(c => (
                      <TableRow key={c.id} className="border-navy-800 hover:bg-navy-800/50">
                        <TableCell className="text-white">
                          <div className="text-sm">{c.property?.title}</div>
                          <div className="text-xs text-navy-500">{c.property?.internal_code} · {c.property?.city}</div>
                        </TableCell>
                        <TableCell className="text-white">{c.client?.full_name}</TableCell>
                        <TableCell className="text-navy-300 text-sm">{formatDate(c.start_date)}{c.end_date ? ` → ${formatDate(c.end_date)}` : ""}</TableCell>
                        <TableCell className="text-gold-500 font-medium">{formatBRL(Number(c.monthly_rent))}</TableCell>
                        <TableCell className="text-navy-300">dia {c.due_day}</TableCell>
                        <TableCell>
                          <Badge className={c.status === "ativo" ? "bg-green-500/20 text-green-400" : "bg-navy-700 text-navy-400"}>{c.status}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button size="sm" variant="ghost" onClick={() => generateNext.mutate(c.id)} title="Gerar próxima mensalidade">
                              <RefreshCw className="w-4 h-4 text-navy-300" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setContractDialog({ open: true, contract: c })}>
                              <Edit className="w-4 h-4 text-navy-300" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => { if (confirm("Excluir contrato?")) deleteContract.mutate(c.id); }}>
                              <Trash2 className="w-4 h-4 text-red-400" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* PAGAMENTOS */}
          <TabsContent value="pagamentos" className="space-y-3">
            <div className="flex justify-end">
              <Button variant="outline" className="border-navy-700 text-navy-200" onClick={() => refetchPayments()}>
                <RefreshCw className="w-4 h-4 mr-2" />Atualizar
              </Button>
            </div>
            <Card className="bg-navy-900 border-navy-800">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-navy-800 hover:bg-transparent">
                      <TableHead className="text-navy-400">Mês ref.</TableHead>
                      <TableHead className="text-navy-400">Imóvel / Inquilino</TableHead>
                      <TableHead className="text-navy-400">Vencimento</TableHead>
                      <TableHead className="text-navy-400">Valor</TableHead>
                      <TableHead className="text-navy-400">Pago</TableHead>
                      <TableHead className="text-navy-400">Status</TableHead>
                      <TableHead className="text-navy-400 text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.length === 0 ? (
                      <TableRow><TableCell colSpan={7} className="text-center text-navy-500 py-8">Nenhum pagamento. Use "Gerar próxima mensalidade" em um contrato.</TableCell></TableRow>
                    ) : payments.map(p => {
                      const cfg = paymentStatusConfig[p.status] || paymentStatusConfig.pendente;
                      const Icon = cfg.icon;
                      return (
                        <TableRow key={p.id} className="border-navy-800 hover:bg-navy-800/50">
                          <TableCell className="text-white capitalize">{new Date(p.reference_month).toLocaleDateString("pt-BR", { month: "short", year: "numeric" })}</TableCell>
                          <TableCell>
                            <div className="text-sm text-white">{p.contract?.property?.title}</div>
                            <div className="text-xs text-navy-500">{p.contract?.client?.full_name}</div>
                          </TableCell>
                          <TableCell className="text-navy-300">{formatDate(p.due_date)}</TableCell>
                          <TableCell className="text-gold-500 font-medium">{formatBRL(Number(p.amount))}</TableCell>
                          <TableCell className="text-navy-300">{p.paid_amount ? formatBRL(Number(p.paid_amount)) : "-"}</TableCell>
                          <TableCell>
                            <Badge className={cfg.className}><Icon className="w-3 h-3 mr-1" />{cfg.label}</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button size="sm" variant="outline" className="border-navy-700 text-navy-200" onClick={() => setPaymentDialog({ open: true, payment: p })}>
                              Registrar
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* CLIENTES */}
          <TabsContent value="clientes" className="space-y-3">
            <div className="flex justify-end">
              <Button className="bg-gold-500 hover:bg-gold-600 text-navy-900" onClick={() => setClientDialog({ open: true, client: null })}>
                <Plus className="w-4 h-4 mr-2" />Novo Cliente
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredClients.length === 0 ? (
                <Card className="bg-navy-900 border-navy-800 col-span-full"><CardContent className="py-12 text-center text-navy-400">Nenhum cliente cadastrado.</CardContent></Card>
              ) : filteredClients.map(c => (
                <Card key={c.id} className="bg-navy-900 border-navy-800">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-white truncate">{c.full_name}</h3>
                        <Badge className="bg-navy-800 text-navy-300 mt-1 capitalize">{c.client_type}</Badge>
                      </div>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => setClientDialog({ open: true, client: c })}><Edit className="w-4 h-4 text-navy-300" /></Button>
                        <Button size="sm" variant="ghost" onClick={() => { if (confirm("Excluir cliente?")) deleteClient.mutate(c.id); }}><Trash2 className="w-4 h-4 text-red-400" /></Button>
                      </div>
                    </div>
                    <div className="mt-3 space-y-1 text-sm text-navy-300">
                      <div className="flex items-center gap-2"><Phone className="w-3 h-3 text-navy-500" />{c.phone}</div>
                      {c.email && <div className="flex items-center gap-2"><Mail className="w-3 h-3 text-navy-500" />{c.email}</div>}
                      {c.document_number && <div className="text-xs text-navy-500">{c.document_type}: {c.document_number}</div>}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        <ClientFormDialog open={clientDialog.open} onOpenChange={(o) => setClientDialog({ ...clientDialog, open: o })} client={clientDialog.client} />
        <ContractFormDialog open={contractDialog.open} onOpenChange={(o) => setContractDialog({ ...contractDialog, open: o })} contract={contractDialog.contract} defaultPropertyId={contractDialog.defaultPropertyId} />
        <PaymentFormDialog open={paymentDialog.open} onOpenChange={(o) => setPaymentDialog({ ...paymentDialog, open: o })} payment={paymentDialog.payment} />
      </div>
    </AdminLayout>
  );
}
