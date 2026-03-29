import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Phone,
  MessageSquare,
  MoreVertical,
  Plus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import AdminLayout from '@/components/admin/AdminLayout';
import LeadDetailSheet from '@/components/admin/LeadDetailSheet';
import LeadFormDialog from '@/components/admin/LeadFormDialog';
import { supabase } from '@/integrations/supabase/client';
import { Tables, Enums } from '@/integrations/supabase/types';
import { useToast } from '@/hooks/use-toast';

type Lead = Tables<'leads'>;
type LeadStatus = Enums<'lead_status'>;

const pipelineStages: { status: LeadStatus; label: string; color: string }[] = [
  { status: 'novo', label: 'Novo', color: 'bg-blue-500' },
  { status: 'contatado', label: 'Contatado', color: 'bg-yellow-500' },
  { status: 'visita_agendada', label: 'Visita', color: 'bg-purple-500' },
  { status: 'negociacao', label: 'Negociação', color: 'bg-orange-500' },
  { status: 'venda_fechada', label: 'Fechado', color: 'bg-green-500' },
];

const temperatureColors: Record<string, string> = {
  quente: 'border-l-red-500 bg-red-500/5',
  morno: 'border-l-yellow-500 bg-yellow-500/5',
  frio: 'border-l-blue-500 bg-blue-500/5',
};

const temperatureLabels: Record<string, string> = {
  quente: '🔥 Quente',
  morno: '☀️ Morno',
  frio: '❄️ Frio',
};

const AdminLeads = () => {
  const { toast } = useToast();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [temperatureFilter, setTemperatureFilter] = useState<string>('all');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setLeads(data || []);
    } catch (error) {
      console.error('Error fetching leads:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar os leads.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const updateLeadStatus = async (leadId: string, newStatus: LeadStatus) => {
    try {
      const { error } = await supabase
        .from('leads')
        .update({ status: newStatus })
        .eq('id', leadId);

      if (error) throw error;

      setLeads(
        leads.map((lead) =>
          lead.id === leadId ? { ...lead, status: newStatus } : lead
        )
      );

      toast({
        title: 'Status atualizado',
        description: 'O lead foi movido para a nova etapa.',
      });
    } catch (error) {
      console.error('Error updating lead status:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível atualizar o status.',
        variant: 'destructive',
      });
    }
  };

  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.phone.includes(searchTerm) ||
      lead.email?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesTemperature =
      temperatureFilter === 'all' || lead.temperature === temperatureFilter;

    return matchesSearch && matchesTemperature;
  });

  // Ordenar por temperatura: quente primeiro, depois morno, depois frio
  const temperatureOrder: Record<string, number> = {
    quente: 1,
    morno: 2,
    frio: 3,
  };

  const getLeadsByStatus = (status: LeadStatus) =>
    filteredLeads
      .filter((lead) => lead.status === status)
      .sort((a, b) => {
        const orderA = temperatureOrder[a.temperature || 'morno'];
        const orderB = temperatureOrder[b.temperature || 'morno'];
        return orderA - orderB;
      });

  const LeadCard = ({ lead }: { lead: Lead }) => (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`p-2.5 rounded-lg border-l-4 cursor-pointer hover:bg-navy-700/50 transition-colors ${
        temperatureColors[lead.temperature || 'morno']
      }`}
      onClick={() => {
        setSelectedLead(lead);
        setSheetOpen(true);
      }}
    >
      <div className="flex items-start justify-between mb-1.5">
        <div className="min-w-0 flex-1">
          <p className="font-medium text-white text-xs truncate">{lead.name}</p>
          <p className="text-[10px] text-navy-400 truncate">{lead.phone}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <button className="p-0.5 text-navy-400 hover:text-white rounded flex-shrink-0">
              <MoreVertical className="w-3.5 h-3.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-navy-800 border-navy-700">
            {pipelineStages.map((stage) => (
              <DropdownMenuItem
                key={stage.status}
                onClick={(e) => {
                  e.stopPropagation();
                  updateLeadStatus(lead.id, stage.status);
                }}
                className="text-navy-200 focus:text-white focus:bg-navy-700"
              >
                <div className={`w-2 h-2 rounded-full ${stage.color} mr-2`} />
                Mover para {stage.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex items-center justify-between">
        <Badge
          variant="outline"
          className="text-[9px] px-1.5 py-0 h-4 border-navy-600 text-navy-400"
        >
          {temperatureLabels[lead.temperature || 'morno']}
        </Badge>
        <div className="flex gap-0.5">
          <a
            href={`tel:${lead.phone}`}
            onClick={(e) => e.stopPropagation()}
            className="p-1 text-navy-400 hover:text-white hover:bg-navy-600 rounded transition-colors"
          >
            <Phone className="w-3 h-3" />
          </a>
          <a
            href={`https://wa.me/${lead.whatsapp || lead.phone.replace(/\D/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="p-1 text-navy-400 hover:text-green-400 hover:bg-navy-600 rounded transition-colors"
          >
            <MessageSquare className="w-3 h-3" />
          </a>
        </div>
      </div>
    </motion.div>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold text-white">Pipeline de Vendas</h1>
            <p className="text-navy-400">Gerencie seus leads e acompanhe o funil de vendas</p>
          </div>
          <Button
            className="bg-gold-500 hover:bg-gold-600 text-navy-900"
            onClick={() => {
              setEditingLead(null);
              setFormOpen(true);
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Novo Lead
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-500" />
            <Input
              placeholder="Buscar por nome, telefone ou email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-navy-900 border-navy-700 text-white placeholder:text-navy-500"
            />
          </div>
          <Select value={temperatureFilter} onValueChange={setTemperatureFilter}>
            <SelectTrigger className="w-full sm:w-40 bg-navy-900 border-navy-700 text-white">
              <SelectValue placeholder="Temperatura" />
            </SelectTrigger>
            <SelectContent className="bg-navy-800 border-navy-700">
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="quente">🔥 Quente</SelectItem>
              <SelectItem value="morno">☀️ Morno</SelectItem>
              <SelectItem value="frio">❄️ Frio</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Pipeline View */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-96 bg-navy-900 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 overflow-x-auto pb-4">
            {pipelineStages.map((stage) => {
              const stageLeads = getLeadsByStatus(stage.status);
              return (
                <Card key={stage.status} className="bg-navy-900 border-navy-800 min-w-[220px]">
                  <CardHeader className="pb-2 px-3 pt-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-2.5 h-2.5 rounded-full ${stage.color}`} />
                        <CardTitle className="text-xs font-medium text-white">
                          {stage.label}
                        </CardTitle>
                      </div>
                      <Badge
                        variant="outline"
                        className="text-[10px] px-1.5 py-0 h-4 border-navy-700 text-navy-400"
                      >
                        {stageLeads.length}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-1.5 max-h-[400px] overflow-y-auto px-2 pb-2">
                    {stageLeads.length === 0 ? (
                      <div className="text-center py-6 text-navy-500 text-xs">
                        Nenhum lead
                      </div>
                    ) : (
                      stageLeads.map((lead) => <LeadCard key={lead.id} lead={lead} />)
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Lost leads section */}
        {filteredLeads.filter((l) => l.status === 'perdido').length > 0 && (
          <Card className="bg-navy-900 border-navy-800">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-red-400 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                Perdidos ({filteredLeads.filter((l) => l.status === 'perdido').length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                {filteredLeads
                  .filter((l) => l.status === 'perdido')
                  .map((lead) => (
                    <LeadCard key={lead.id} lead={lead} />
                  ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Lead Detail Sheet */}
        <LeadDetailSheet
          lead={selectedLead}
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          onUpdate={() => {
            fetchLeads();
            setSheetOpen(false);
          }}
          onEdit={(lead) => {
            setSheetOpen(false);
            setEditingLead(lead);
            setFormOpen(true);
          }}
        />

        {/* Lead Form Dialog */}
        <LeadFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          lead={editingLead}
          onSuccess={() => {
            fetchLeads();
            setFormOpen(false);
            setEditingLead(null);
          }}
        />
      </div>
    </AdminLayout>
  );
};

export default AdminLeads;
