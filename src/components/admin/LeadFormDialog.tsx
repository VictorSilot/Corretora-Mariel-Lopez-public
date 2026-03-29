import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { supabase } from '@/integrations/supabase/client';
import { Tables, Enums } from '@/integrations/supabase/types';
import { useToast } from '@/hooks/use-toast';

type Lead = Tables<'leads'>;

interface PropertyOption {
  id: string;
  title: string;
  city: string;
  internal_code: string | null;
}

const phoneRegex = /^[\d\s()+-]+$/;

const formSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100),
  phone: z.string().min(8, 'Telefone inválido').max(20).regex(phoneRegex, 'Formato de telefone inválido'),
  whatsapp: z.string().max(20).optional().nullable(),
  email: z.string().email('Email inválido').max(255).optional().or(z.literal('')),
  property_id: z.string().uuid().optional().nullable(),
  source: z.enum(['site', 'whatsapp', 'manual', 'indicacao', 'outro']),
  status: z.enum(['novo', 'contatado', 'visita_agendada', 'negociacao', 'venda_fechada', 'perdido']),
  temperature: z.enum(['quente', 'morno', 'frio']),
  notes: z.string().max(1000).optional(),
});

type FormData = z.infer<typeof formSchema>;

interface LeadFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lead: Lead | null;
  onSuccess: () => void;
}

const sourceOptions = [
  { value: 'site', label: 'Website' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'manual', label: 'Cadastro Manual' },
  { value: 'indicacao', label: 'Indicação' },
  { value: 'outro', label: 'Outro' },
];

const statusOptions = [
  { value: 'novo', label: 'Novo Lead' },
  { value: 'contatado', label: 'Contatado' },
  { value: 'visita_agendada', label: 'Visita Agendada' },
  { value: 'negociacao', label: 'Negociação' },
  { value: 'venda_fechada', label: 'Venda Fechada' },
  { value: 'perdido', label: 'Perdido' },
];

const temperatureOptions = [
  { value: 'quente', label: '🔥 Quente' },
  { value: 'morno', label: '☀️ Morno' },
  { value: 'frio', label: '❄️ Frio' },
];

const LeadFormDialog = ({
  open,
  onOpenChange,
  lead,
  onSuccess,
}: LeadFormDialogProps) => {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [properties, setProperties] = useState<PropertyOption[]>([]);
  const [loadingProperties, setLoadingProperties] = useState(true);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      phone: '',
      whatsapp: '',
      email: '',
      property_id: null,
      source: 'manual',
      status: 'novo',
      temperature: 'morno',
      notes: '',
    },
  });

  useEffect(() => {
    fetchProperties();
  }, []);

  useEffect(() => {
    if (lead) {
      form.reset({
        name: lead.name,
        phone: lead.phone,
        whatsapp: lead.whatsapp || '',
        email: lead.email || '',
        property_id: lead.property_id || null,
        source: (lead.source as FormData['source']) || 'manual',
        status: lead.status,
        temperature: lead.temperature || 'morno',
        notes: lead.notes || '',
      });
    } else {
      form.reset({
        name: '',
        phone: '',
        whatsapp: '',
        email: '',
        property_id: null,
        source: 'manual',
        status: 'novo',
        temperature: 'morno',
        notes: '',
      });
    }
  }, [lead, form]);

  const fetchProperties = async () => {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('id, title, city, internal_code')
        .order('internal_code');

      if (error) throw error;
      setProperties(data || []);
    } catch (error) {
      console.error('Error fetching properties:', error);
    } finally {
      setLoadingProperties(false);
    }
  };

  const onSubmit = async (data: FormData) => {
    setSaving(true);
    try {
      const leadData = {
        name: data.name.trim(),
        phone: data.phone.trim(),
        whatsapp: data.whatsapp?.trim() || null,
        email: data.email?.trim() || null,
        property_id: data.property_id || null,
        source: data.source,
        status: data.status,
        temperature: data.temperature,
        notes: data.notes?.trim() || null,
      };

      if (lead) {
        const { error } = await supabase
          .from('leads')
          .update(leadData)
          .eq('id', lead.id);

        if (error) throw error;

        toast({
          title: 'Lead atualizado',
          description: 'As informações foram salvas com sucesso.',
        });
      } else {
        const { error } = await supabase.from('leads').insert(leadData);

        if (error) throw error;

        toast({
          title: 'Lead cadastrado',
          description: 'O novo lead foi adicionado com sucesso.',
        });
      }

      onSuccess();
    } catch (error) {
      console.error('Error saving lead:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível salvar o lead.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-navy-900 border-navy-700 max-w-lg max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-white">
            {lead ? 'Editar Lead' : 'Novo Lead'}
          </DialogTitle>
          <DialogDescription className="text-navy-400">
            Preencha as informações do lead abaixo.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh] pr-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Contact Info */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-navy-300">Informações de Contato</h3>

                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-navy-200">Nome Completo *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="João da Silva"
                          className="bg-navy-800 border-navy-700 text-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-navy-200">Telefone *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="(11) 99999-9999"
                            className="bg-navy-800 border-navy-700 text-white"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="whatsapp"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-navy-200">WhatsApp</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="5511999999999"
                            className="bg-navy-800 border-navy-700 text-white"
                            {...field}
                            value={field.value || ''}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-navy-200">Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="joao@email.com"
                          className="bg-navy-800 border-navy-700 text-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Interest & Status */}
              <div className="space-y-4 pt-4 border-t border-navy-700">
                <h3 className="text-sm font-medium text-navy-300">Interesse & Status</h3>

                <FormField
                  control={form.control}
                  name="property_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-navy-200">Imóvel de Interesse</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value || undefined}
                      >
                        <FormControl>
                          <SelectTrigger className="bg-navy-800 border-navy-700 text-white">
                            <SelectValue placeholder="Selecione um imóvel" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-navy-800 border-navy-700 max-h-60">
                          {loadingProperties ? (
                            <SelectItem value="loading" disabled>
                              Carregando...
                            </SelectItem>
                          ) : properties.length === 0 ? (
                            <SelectItem value="empty" disabled>
                              Nenhum imóvel disponível
                            </SelectItem>
                          ) : (
                            properties.map((property) => (
                              <SelectItem key={property.id} value={property.id}>
                                <span className="font-mono text-secondary mr-2">{property.internal_code}</span>
                                {property.title} - {property.city}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="source"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-navy-200">Origem</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-navy-800 border-navy-700 text-white">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-navy-800 border-navy-700">
                            {sourceOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="temperature"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-navy-200">Temperatura</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-navy-800 border-navy-700 text-white">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-navy-800 border-navy-700">
                            {temperatureOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-navy-200">Etapa do Pipeline</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-navy-800 border-navy-700 text-white">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-navy-800 border-navy-700">
                          {statusOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Notes */}
              <div className="space-y-4 pt-4 border-t border-navy-700">
                <h3 className="text-sm font-medium text-navy-300">Notas Internas</h3>

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea
                          placeholder="Adicione observações sobre o lead..."
                          className="bg-navy-800 border-navy-700 text-white min-h-24"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-navy-700">
                <Button
                  type="button"
                  variant="ghost"
                  className="flex-1 text-navy-300"
                  onClick={() => onOpenChange(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-gold-500 hover:bg-gold-600 text-navy-900"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    'Salvar Lead'
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default LeadFormDialog;
