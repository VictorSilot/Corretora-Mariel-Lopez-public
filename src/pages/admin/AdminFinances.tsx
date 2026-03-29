import { useState } from "react";
import { motion } from "framer-motion";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Plus,
  Filter,
  Calendar,
  Trash2,
  Loader2,
} from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  useFinancialTransactions,
  useCreateTransaction,
  useDeleteTransaction,
  calculateFinancialSummary,
  filterTransactionsByPeriod,
  FinancialTransaction,
} from "@/hooks/useFinancial";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

const categoryLabels: Record<string, string> = {
  venda_comissao: "💰 Comissão de Venda",
  locacao_comissao: "🔑 Comissão de Locação",
  agua: "💧 Água",
  energia: "⚡ Energia",
  combustivel: "⛽ Combustível",
  impostos: "📋 Impostos (MEI/CNPJ)",
  limpeza: "🧹 Limpeza",
  atendimento_cliente: "☕ Atendimento a Clientes",
  outros: "📦 Outros",
};

const categoryOptions = [
  { value: "venda_comissao", label: "💰 Comissão de Venda", type: "receita" },
  { value: "locacao_comissao", label: "🔑 Comissão de Locação", type: "receita" },
  { value: "agua", label: "💧 Água", type: "despesa" },
  { value: "energia", label: "⚡ Energia", type: "despesa" },
  { value: "combustivel", label: "⛽ Combustível", type: "despesa" },
  { value: "impostos", label: "📋 Impostos (MEI/CNPJ)", type: "despesa" },
  { value: "limpeza", label: "🧹 Limpeza", type: "despesa" },
  { value: "atendimento_cliente", label: "☕ Atendimento a Clientes", type: "despesa" },
  { value: "outros", label: "📦 Outros", type: "both" },
];

export default function AdminFinances() {
  const { isAdmin } = useAuth();
  const { data: transactions, isLoading } = useFinancialTransactions();
  const createTransaction = useCreateTransaction();
  const deleteTransaction = useDeleteTransaction();

  const [period, setPeriod] = useState<"month" | "quarter" | "semester" | "year">("month");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newTransaction, setNewTransaction] = useState({
    type: "receita" as "receita" | "despesa",
    category: "venda_comissao",
    description: "",
    amount: "",
    transaction_date: format(new Date(), "yyyy-MM-dd"),
    notes: "",
  });
  const [saving, setSaving] = useState(false);

  // Only admins can access finances
  if (!isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const periodTransactions = transactions
    ? filterTransactionsByPeriod(transactions, period)
    : [];
  const summary = calculateFinancialSummary(periodTransactions);

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);

  const periodLabels = {
    month: "Este Mês",
    quarter: "Este Trimestre",
    semester: "Este Semestre",
    year: "Este Ano",
  };

  const handleSubmit = async () => {
    if (!newTransaction.description || !newTransaction.amount) return;

    setSaving(true);
    try {
      await createTransaction.mutateAsync({
        type: newTransaction.type,
        category: newTransaction.category as any,
        description: newTransaction.description,
        amount: parseFloat(newTransaction.amount),
        transaction_date: newTransaction.transaction_date,
        notes: newTransaction.notes || null,
        property_id: null,
        lead_id: null,
      });
      setDialogOpen(false);
      setNewTransaction({
        type: "receita",
        category: "venda_comissao",
        description: "",
        amount: "",
        transaction_date: format(new Date(), "yyyy-MM-dd"),
        notes: "",
      });
    } catch (error) {
      console.error("Error creating transaction:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir esta transação?")) {
      await deleteTransaction.mutateAsync(id);
    }
  };

  const stats = [
    {
      title: "Receitas",
      value: formatCurrency(summary.receitas),
      icon: TrendingUp,
      color: "text-green-500",
      bgColor: "bg-green-500/20",
    },
    {
      title: "Despesas",
      value: formatCurrency(summary.despesas),
      icon: TrendingDown,
      color: "text-red-500",
      bgColor: "bg-red-500/20",
    },
    {
      title: "Lucro Líquido",
      value: formatCurrency(summary.lucroLiquido),
      icon: DollarSign,
      color: summary.lucroLiquido >= 0 ? "text-gold-500" : "text-red-500",
      bgColor: summary.lucroLiquido >= 0 ? "bg-gold-500/20" : "bg-red-500/20",
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Finanças</h1>
            <p className="text-navy-400">Controle financeiro e relatórios</p>
          </div>
          <div className="flex items-center gap-3">
            <Select value={period} onValueChange={(v) => setPeriod(v as typeof period)}>
              <SelectTrigger className="w-40 bg-navy-900 border-navy-700 text-white">
                <Calendar className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-navy-800 border-navy-700">
                <SelectItem value="month">Este Mês</SelectItem>
                <SelectItem value="quarter">Trimestre</SelectItem>
                <SelectItem value="semester">Semestre</SelectItem>
                <SelectItem value="year">Ano</SelectItem>
              </SelectContent>
            </Select>
            <Button
              onClick={() => setDialogOpen(true)}
              className="bg-gold-500 hover:bg-gold-600 text-navy-900"
            >
              <Plus className="h-4 w-4 mr-2" />
              Nova Transação
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="bg-navy-900 border-navy-800">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-navy-400">{stat.title}</p>
                        <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                        <p className="text-xs text-navy-500 mt-1">{periodLabels[period]}</p>
                      </div>
                      <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                        <Icon className={`w-6 h-6 ${stat.color}`} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Transactions List */}
        <Card className="bg-navy-900 border-navy-800">
          <CardHeader>
            <CardTitle className="text-white">Histórico de Transações</CardTitle>
            <CardDescription className="text-navy-400">
              {periodTransactions.length} transações em {periodLabels[period].toLowerCase()}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-navy-500" />
              </div>
            ) : periodTransactions.length === 0 ? (
              <div className="text-center py-12">
                <DollarSign className="h-12 w-12 mx-auto text-navy-700 mb-4" />
                <h3 className="text-lg font-semibold mb-2 text-white">Nenhuma transação</h3>
                <p className="text-navy-400">Adicione sua primeira transação para começar.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {periodTransactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-4 bg-navy-800/50 rounded-lg hover:bg-navy-800 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          transaction.type === "receita"
                            ? "bg-green-500/20 text-green-400"
                            : "bg-red-500/20 text-red-400"
                        }`}
                      >
                        {transaction.type === "receita" ? (
                          <TrendingUp className="w-5 h-5" />
                        ) : (
                          <TrendingDown className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-white">{transaction.description}</p>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs border-navy-600 text-navy-400">
                            {categoryLabels[transaction.category] || transaction.category}
                          </Badge>
                          <span className="text-xs text-navy-500">
                            {format(parseISO(transaction.transaction_date), "dd MMM yyyy", {
                              locale: ptBR,
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <p
                        className={`font-bold ${
                          transaction.type === "receita" ? "text-green-400" : "text-red-400"
                        }`}
                      >
                        {transaction.type === "receita" ? "+" : "-"}
                        {formatCurrency(Number(transaction.amount))}
                      </p>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(transaction.id)}
                        className="text-navy-400 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* New Transaction Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-navy-900 border-navy-700 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">Nova Transação</DialogTitle>
            <DialogDescription className="text-navy-400">
              Registre uma nova receita ou despesa.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-navy-200">Tipo</Label>
              <Select
                value={newTransaction.type}
                onValueChange={(v) =>
                  setNewTransaction({
                    ...newTransaction,
                    type: v as "receita" | "despesa",
                    category: v === "receita" ? "venda_comissao" : "outros",
                  })
                }
              >
                <SelectTrigger className="bg-navy-800 border-navy-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-navy-800 border-navy-700">
                  <SelectItem value="receita">💰 Receita</SelectItem>
                  <SelectItem value="despesa">📉 Despesa</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-navy-200">Categoria</Label>
              <Select
                value={newTransaction.category}
                onValueChange={(v) => setNewTransaction({ ...newTransaction, category: v })}
              >
                <SelectTrigger className="bg-navy-800 border-navy-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-navy-800 border-navy-700">
                  {categoryOptions
                    .filter(
                      (opt) =>
                        opt.type === "both" || opt.type === newTransaction.type
                    )
                    .map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-navy-200">Descrição</Label>
              <Input
                placeholder="Ex: Comissão venda casa Damha"
                value={newTransaction.description}
                onChange={(e) =>
                  setNewTransaction({ ...newTransaction, description: e.target.value })
                }
                className="bg-navy-800 border-navy-700 text-white placeholder:text-navy-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-navy-200">Valor (R$)</Label>
                <Input
                  type="number"
                  placeholder="0,00"
                  value={newTransaction.amount}
                  onChange={(e) =>
                    setNewTransaction({ ...newTransaction, amount: e.target.value })
                  }
                  className="bg-navy-800 border-navy-700 text-white placeholder:text-navy-500"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-navy-200">Data</Label>
                <Input
                  type="date"
                  value={newTransaction.transaction_date}
                  onChange={(e) =>
                    setNewTransaction({ ...newTransaction, transaction_date: e.target.value })
                  }
                  className="bg-navy-800 border-navy-700 text-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-navy-200">Observações (opcional)</Label>
              <Textarea
                placeholder="Notas adicionais..."
                value={newTransaction.notes}
                onChange={(e) => setNewTransaction({ ...newTransaction, notes: e.target.value })}
                className="bg-navy-800 border-navy-700 text-white placeholder:text-navy-500"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setDialogOpen(false)}
              className="text-navy-300"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={saving || !newTransaction.description || !newTransaction.amount}
              className="bg-gold-500 hover:bg-gold-600 text-navy-900"
            >
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Salvar Transação
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
