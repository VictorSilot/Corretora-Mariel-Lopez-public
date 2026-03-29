import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  Phone,
  Mail,
  MessageSquare,
  Calendar,
  Clock,
  Edit,
  Trash2,
  Plus,
  Send,
  Loader2,
  ThermometerSun,
  Sparkles,
  Brain,
  FileText,
  Wand2,
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { Tables, Enums } from '@/integrations/supabase/types';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { useAIAssistant } from '@/hooks/useAIAssistant';

type Lead = Tables<'leads'>;
type LeadInteraction = Tables<'lead_interactions'>;
type LeadStatus = Enums<'lead_status'>;
type LeadTemperature = Enums<'lead_temperature'>;

interface LeadDetailSheetProps {
  lead: Lead | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: () => void;
  onEdit?: (lead: Lead) => void;
}

const statusOptions: { value: LeadStatus; label: string }[] = [
  { value: 'novo', label: 'Novo' },
  { value: 'contatado', label: 'Contatado' },
  { value: 'visita_agendada', label: 'Visita Agendada' },
  { value: 'negociacao', label: 'Negociação' },
  { value: 'venda_fechada', label: 'Venda Fechada' },
  { value: 'perdido', label: 'Perdido' },
];

const temperatureOptions: { value: LeadTemperature; label: string; color: string }[] = [
  { value: 'quente', label: '🔥 Quente', color: 'text-red-400' },
  { value: 'morno', label: '☀️ Morno', color: 'text-yellow-400' },
  { value: 'frio', label: '❄️ Frio', color: 'text-blue-400' },
];

const interactionTypes = [
  { value: 'ligacao', label: 'Ligação' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'email', label: 'Email' },
  { value: 'visita', label: 'Visita' },
  { value: 'reuniao', label: 'Reunião' },
  { value: 'outro', label: 'Outro' },
];

const LeadDetailSheet = ({ lead, open, onOpenChange, onUpdate, onEdit }: LeadDetailSheetProps) => {
  const { toast } = useToast();
  const { isAdmin } = useAuth();
  const { loading: aiLoading, classifyLead, suggestMessage, summarizeHistory } = useAIAssistant();
  const [interactions, setInteractions] = useState<LeadInteraction[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);

  // Edit form state
  const [status, setStatus] = useState<LeadStatus>('novo');
  const [temperature, setTemperature] = useState<LeadTemperature>('morno');
  const [notes, setNotes] = useState('');

  // New interaction form
  const [newInteractionType, setNewInteractionType] = useState('ligacao');
  const [newInteractionDesc, setNewInteractionDesc] = useState('');
  const [addingInteraction, setAddingInteraction] = useState(false);

  // AI state
  const [suggestedMessage, setSuggestedMessage] = useState<string | null>(null);
  const [aiSummary, setAiSummary] = useState<string | null>(null);

  useEffect(() => {
    if (lead && open) {
      setStatus(lead.status);
      setTemperature(lead.temperature || 'morno');
      setNotes(lead.notes || '');
      setAiSummary(lead.ai_summary || null);
      setSuggestedMessage(null);
      fetchInteractions();
    }
  }, [lead, open]);

  const fetchInteractions = async () => {
    if (!lead) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('lead_interactions')
        .select('*')
        .eq('lead_id', lead.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setInteractions(data || []);
    } catch (error) {
      console.error('Error fetching interactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!lead) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('leads')
        .update({
          status,
          temperature,
          notes,
        })
        .eq('id', lead.id);

      if (error) throw error;

      toast({
        title: 'Lead atualizado',
        description: 'As informações foram salvas.',
      });
      setEditMode(false);
      onUpdate();
    } catch (error) {
      console.error('Error updating lead:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível salvar as alterações.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const addInteraction = async () => {
    if (!lead || !newInteractionDesc.trim()) return;

    setAddingInteraction(true);
    try {
      const { error } = await supabase.from('lead_interactions').insert({
        lead_id: lead.id,
        type: newInteractionType,
        description: newInteractionDesc.trim(),
      });

      if (error) throw error;

      toast({
        title: 'Interação registrada',
        description: 'A interação foi adicionada ao histórico.',
      });
      setNewInteractionDesc('');
      fetchInteractions();
    } catch (error) {
      console.error('Error adding interaction:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível registrar a interação.',
        variant: 'destructive',
      });
    } finally {
      setAddingInteraction(false);
    }
  };

  const deleteLead = async () => {
    if (!lead) return;

    if (!confirm('Tem certeza que deseja excluir este lead?')) return;

    try {
      const { error } = await supabase.from('leads').delete().eq('id', lead.id);

      if (error) throw error;

      toast({
        title: 'Lead excluído',
        description: 'O lead foi removido do sistema.',
      });
      onOpenChange(false);
      onUpdate();
    } catch (error) {
      console.error('Error deleting lead:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível excluir o lead.',
        variant: 'destructive',
      });
    }
  };

  // AI Functions
  const handleClassifyLead = async () => {
    if (!lead) return;
    
    const leadData = {
      name: lead.name,
      phone: lead.phone,
      email: lead.email || undefined,
      notes: lead.notes || undefined,
      source: lead.source || undefined,
      status: lead.status,
      temperature: lead.temperature || undefined,
      interactions: interactions.map(i => ({
        type: i.type,
        description: i.description,
        created_at: i.created_at,
      })),
    };
    
    const classification = await classifyLead(leadData);
    if (classification && ['quente', 'morno', 'frio'].includes(classification)) {
      const validTemp = classification as LeadTemperature;
      setTemperature(validTemp);
      // Save to database
      await supabase
        .from('leads')
        .update({ temperature: validTemp })
        .eq('id', lead.id);
      
      toast({
        title: 'Lead classificado',
        description: `O lead foi classificado como ${classification}.`,
      });
    }
  };

  const handleSuggestMessage = async () => {
    if (!lead) return;
    
    const leadData = {
      name: lead.name,
      phone: lead.phone,
      email: lead.email || undefined,
      notes: lead.notes || undefined,
      source: lead.source || undefined,
      status: lead.status,
      temperature: lead.temperature || undefined,
      interactions: interactions.map(i => ({
        type: i.type,
        description: i.description,
        created_at: i.created_at,
      })),
    };
    
    const suggestion = await suggestMessage(leadData);
    if (suggestion) {
      setSuggestedMessage(suggestion);
    }
  };

  const handleSummarizeHistory = async () => {
    if (!lead) return;
    
    const leadData = {
      name: lead.name,
      phone: lead.phone,
      email: lead.email || undefined,
      notes: lead.notes || undefined,
      source: lead.source || undefined,
      status: lead.status,
      temperature: lead.temperature || undefined,
      interactions: interactions.map(i => ({
        type: i.type,
        description: i.description,
        created_at: i.created_at,
      })),
    };
    
    const summary = await summarizeHistory(leadData);
    if (summary) {
      setAiSummary(summary);
      // Save to database
      await supabase
        .from('leads')
        .update({ ai_summary: summary })
        .eq('id', lead.id);
      
      toast({
        title: 'Resumo gerado',
        description: 'O resumo foi gerado e salvo.',
      });
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: 'Copiado!',
      description: 'Mensagem copiada para a área de transferência.',
    });
  };

  if (!lead) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="bg-navy-900 border-navy-700 w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="text-white flex items-center justify-between">
            <span>{lead.name}</span>
            <div className="flex gap-2">
              {onEdit && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onEdit(lead)}
                  className="text-navy-400 hover:text-white"
                  title="Editar Lead"
                >
                  <Edit className="w-4 h-4" />
                </Button>
              )}
              {!onEdit && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setEditMode(!editMode)}
                  className="text-navy-400 hover:text-white"
                >
                  <Edit className="w-4 h-4" />
                </Button>
              )}
              {isAdmin && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={deleteLead}
                  className="text-red-400 hover:text-red-300"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </SheetTitle>
          <SheetDescription className="text-navy-400">
            Lead desde {format(new Date(lead.created_at), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-120px)] mt-6 pr-4">
          <div className="space-y-6">
            {/* Contact Info */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-navy-300">Contato</h3>
              <div className="flex flex-col gap-2">
                <a
                  href={`tel:${lead.phone}`}
                  className="flex items-center gap-3 p-3 bg-navy-800/50 rounded-lg hover:bg-navy-800 transition-colors"
                >
                  <Phone className="w-4 h-4 text-navy-400" />
                  <span className="text-white">{lead.phone}</span>
                </a>
                {lead.email && (
                  <a
                    href={`mailto:${lead.email}`}
                    className="flex items-center gap-3 p-3 bg-navy-800/50 rounded-lg hover:bg-navy-800 transition-colors"
                  >
                    <Mail className="w-4 h-4 text-navy-400" />
                    <span className="text-white">{lead.email}</span>
                  </a>
                )}
                <a
                  href={`https://wa.me/${lead.whatsapp || lead.phone.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 bg-green-500/10 rounded-lg hover:bg-green-500/20 transition-colors"
                >
                  <MessageSquare className="w-4 h-4 text-green-400" />
                  <span className="text-green-400">Abrir WhatsApp</span>
                </a>
              </div>
            </div>

            <Separator className="bg-navy-700" />

            {/* Status & Temperature */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-navy-300">Status</h3>
              {editMode ? (
                <div className="space-y-3">
                  <Select value={status} onValueChange={(v) => setStatus(v as LeadStatus)}>
                    <SelectTrigger className="bg-navy-800 border-navy-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-navy-800 border-navy-700">
                      {statusOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={temperature}
                    onValueChange={(v) => setTemperature(v as LeadTemperature)}
                  >
                    <SelectTrigger className="bg-navy-800 border-navy-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-navy-800 border-navy-700">
                      {temperatureOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Badge variant="outline" className="text-navy-300 border-navy-600">
                    {statusOptions.find((s) => s.value === lead.status)?.label}
                  </Badge>
                  <Badge variant="outline" className="border-navy-600">
                    <span className={temperatureOptions.find((t) => t.value === lead.temperature)?.color}>
                      {temperatureOptions.find((t) => t.value === lead.temperature)?.label}
                    </span>
                  </Badge>
                </div>
              )}
            </div>

            <Separator className="bg-navy-700" />

            {/* Notes */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-navy-300">Notas</h3>
              {editMode ? (
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Adicione notas sobre este lead..."
                  className="bg-navy-800 border-navy-700 text-white min-h-24"
                />
              ) : (
                <p className="text-navy-400 text-sm">
                  {lead.notes || 'Nenhuma nota adicionada.'}
                </p>
              )}
            </div>

            {editMode && (
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  onClick={() => setEditMode(false)}
                  className="flex-1 text-navy-300"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 bg-gold-500 hover:bg-gold-600 text-navy-900"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Salvar'
                  )}
                </Button>
              </div>
            )}

            <Separator className="bg-navy-700" />

            {/* AI Assistant */}
            <div className="space-y-3 p-4 rounded-lg border border-purple-500/30 bg-purple-500/5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <h3 className="text-sm font-medium text-purple-400">Assistente IA</h3>
              </div>
              
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClassifyLead}
                  disabled={aiLoading}
                  className="border-purple-500/30 text-purple-300 hover:bg-purple-500/10 text-xs"
                >
                  {aiLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <ThermometerSun className="w-3 h-3 mr-1" />}
                  Classificar
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSuggestMessage}
                  disabled={aiLoading}
                  className="border-purple-500/30 text-purple-300 hover:bg-purple-500/10 text-xs"
                >
                  {aiLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3 mr-1" />}
                  Sugerir Msg
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSummarizeHistory}
                  disabled={aiLoading}
                  className="border-purple-500/30 text-purple-300 hover:bg-purple-500/10 text-xs"
                >
                  {aiLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <FileText className="w-3 h-3 mr-1" />}
                  Resumir
                </Button>
              </div>

              {/* AI Summary */}
              {aiSummary && (
                <div className="p-3 bg-navy-800/50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="w-3 h-3 text-purple-400" />
                    <span className="text-xs text-purple-400 font-medium">Resumo IA</span>
                  </div>
                  <p className="text-sm text-navy-300">{aiSummary}</p>
                </div>
              )}

              {/* Suggested Message */}
              {suggestedMessage && (
                <div className="p-3 bg-navy-800/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-3 h-3 text-green-400" />
                      <span className="text-xs text-green-400 font-medium">Mensagem Sugerida</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(suggestedMessage)}
                      className="h-6 px-2 text-xs text-navy-400 hover:text-white"
                    >
                      Copiar
                    </Button>
                  </div>
                  <p className="text-sm text-navy-300">{suggestedMessage}</p>
                  <a
                    href={`https://wa.me/${lead.whatsapp || lead.phone.replace(/\D/g, '')}?text=${encodeURIComponent(suggestedMessage)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs text-green-400 hover:text-green-300"
                  >
                    <Send className="w-3 h-3" />
                    Enviar via WhatsApp
                  </a>
                </div>
              )}
            </div>

            <Separator className="bg-navy-700" />

            {/* Add Interaction */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-navy-300">Registrar Interação</h3>
              <div className="space-y-2">
                <Select value={newInteractionType} onValueChange={setNewInteractionType}>
                  <SelectTrigger className="bg-navy-800 border-navy-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-navy-800 border-navy-700">
                    {interactionTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex gap-2">
                  <Input
                    value={newInteractionDesc}
                    onChange={(e) => setNewInteractionDesc(e.target.value)}
                    placeholder="Descreva a interação..."
                    className="bg-navy-800 border-navy-700 text-white"
                  />
                  <Button
                    onClick={addInteraction}
                    disabled={addingInteraction || !newInteractionDesc.trim()}
                    size="icon"
                    className="bg-gold-500 hover:bg-gold-600 text-navy-900"
                  >
                    {addingInteraction ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>

            <Separator className="bg-navy-700" />

            {/* Interaction History */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-navy-300">Histórico</h3>
              {loading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-16 bg-navy-800 rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : interactions.length === 0 ? (
                <p className="text-navy-500 text-sm text-center py-4">
                  Nenhuma interação registrada.
                </p>
              ) : (
                <div className="space-y-2">
                  {interactions.map((interaction) => (
                    <div
                      key={interaction.id}
                      className="p-3 bg-navy-800/50 rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <Badge variant="outline" className="text-xs border-navy-600 text-navy-400">
                          {interactionTypes.find((t) => t.value === interaction.type)?.label}
                        </Badge>
                        <span className="text-xs text-navy-500">
                          {format(new Date(interaction.created_at), "d/MM/yy 'às' HH:mm")}
                        </span>
                      </div>
                      <p className="text-sm text-navy-300">{interaction.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};

export default LeadDetailSheet;
