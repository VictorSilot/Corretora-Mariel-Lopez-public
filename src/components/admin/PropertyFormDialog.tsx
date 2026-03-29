import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, Plus, X, Info } from 'lucide-react';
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
import { Switch } from '@/components/ui/switch';
import {
  Form,
  FormControl,
  FormDescription,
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
import { Tables } from '@/integrations/supabase/types';
import { useToast } from '@/hooks/use-toast';
import { ImageUpload } from './ImageUpload';

type Property = Tables<'properties'>;

const formSchema = z.object({
  title: z.string().min(3, 'Título deve ter pelo menos 3 caracteres'),
  description: z.string().optional(),
  price: z.number().min(1, 'Preço é obrigatório'),
  property_type: z.enum(['casa', 'apartamento', 'terreno', 'comercial', 'rural']),
  operation_type: z.enum(['venda', 'locacao', 'venda_e_locacao']),
  status: z.enum(['disponivel', 'reservado', 'vendido', 'alugado']),
  address: z.string().min(5, 'Endereço é obrigatório'),
  neighborhood: z.string().optional(),
  city: z.string().min(2, 'Cidade é obrigatória'),
  state: z.string().min(2, 'Estado é obrigatório'),
  zipcode: z.string().optional(),
  bedrooms: z.number().min(0).optional(),
  bathrooms: z.number().min(0).optional(),
  parking_spots: z.number().min(0).optional(),
  area_total: z.number().min(0).optional(),
  area_built: z.number().min(0).optional(),
  featured: z.boolean().default(false),
  images: z.array(z.string()).default([]),
  features: z.array(z.string()).default([]),
  // Owner fields (private - CRM only)
  owner_name: z.string().optional(),
  owner_phone: z.string().optional(),
  owner_email: z.string().email('Email inválido').optional().or(z.literal('')),
});

type FormData = z.infer<typeof formSchema>;

interface PropertyFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  property: Property | null;
  onSuccess: () => void;
}

const PropertyFormDialog = ({
  open,
  onOpenChange,
  property,
  onSuccess,
}: PropertyFormDialogProps) => {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [newFeature, setNewFeature] = useState('');

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      price: 0,
      property_type: 'casa',
      operation_type: 'venda',
      status: 'disponivel',
      address: '',
      neighborhood: '',
      city: '',
      state: 'MS',
      zipcode: '',
      bedrooms: 0,
      bathrooms: 0,
      parking_spots: 0,
      area_total: 0,
      area_built: 0,
      featured: false,
      images: [],
      features: [],
      owner_name: '',
      owner_phone: '',
      owner_email: '',
    },
  });

  useEffect(() => {
    if (property) {
      form.reset({
        title: property.title,
        description: property.description || '',
        price: Number(property.price),
        property_type: property.property_type,
        operation_type: (property as any).operation_type || 'venda',
        status: property.status,
        address: property.address,
        neighborhood: property.neighborhood || '',
        city: property.city,
        state: property.state,
        zipcode: property.zipcode || '',
        bedrooms: property.bedrooms || 0,
        bathrooms: property.bathrooms || 0,
        parking_spots: property.parking_spots || 0,
        area_total: property.area_total ? Number(property.area_total) : 0,
        area_built: property.area_built ? Number(property.area_built) : 0,
        featured: property.featured || false,
        images: property.images || [],
        features: property.features || [],
        owner_name: property.owner_name || '',
        owner_phone: property.owner_phone || '',
        owner_email: property.owner_email || '',
      });
    } else {
      form.reset({
        title: '',
        description: '',
        price: 0,
        property_type: 'casa',
        operation_type: 'venda',
        status: 'disponivel',
        address: '',
        neighborhood: '',
        city: '',
        state: 'MS',
        zipcode: '',
        bedrooms: 0,
        bathrooms: 0,
        parking_spots: 0,
        area_total: 0,
        area_built: 0,
        featured: false,
        images: [],
        features: [],
        owner_name: '',
        owner_phone: '',
        owner_email: '',
      });
    }
  }, [property, form]);

  const onSubmit = async (data: FormData) => {
    setSaving(true);
    try {
      const propertyData = {
        title: data.title,
        description: data.description || null,
        price: data.price,
        property_type: data.property_type,
        operation_type: data.operation_type,
        status: data.status,
        address: data.address,
        neighborhood: data.neighborhood || null,
        city: data.city,
        state: data.state,
        zipcode: data.zipcode || null,
        bedrooms: data.bedrooms || 0,
        bathrooms: data.bathrooms || 0,
        parking_spots: data.parking_spots || 0,
        area_total: data.area_total || null,
        area_built: data.area_built || null,
        featured: data.featured,
        images: data.images,
        features: data.features,
        // Owner data (private)
        owner_name: data.owner_name || null,
        owner_phone: data.owner_phone || null,
        owner_email: data.owner_email || null,
      };

      if (property) {
        const { error } = await supabase
          .from('properties')
          .update(propertyData)
          .eq('id', property.id);

        if (error) throw error;

        toast({
          title: 'Imóvel atualizado',
          description: 'As alterações foram salvas com sucesso.',
        });
      } else {
        const { error } = await supabase.from('properties').insert(propertyData);

        if (error) throw error;

        toast({
          title: 'Imóvel cadastrado',
          description: 'O novo imóvel foi adicionado com sucesso.',
        });
      }

      onSuccess();
    } catch (error) {
      console.error('Error saving property:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível salvar o imóvel.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const addFeature = () => {
    if (newFeature.trim()) {
      const currentFeatures = form.getValues('features');
      form.setValue('features', [...currentFeatures, newFeature.trim()]);
      setNewFeature('');
    }
  };

  const removeFeature = (index: number) => {
    const currentFeatures = form.getValues('features');
    form.setValue(
      'features',
      currentFeatures.filter((_, i) => i !== index)
    );
  };

  const handleImagesChange = (images: string[]) => {
    form.setValue('images', images);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-navy-900 border-navy-700 max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-white">
            {property ? 'Editar Imóvel' : 'Novo Imóvel'}
          </DialogTitle>
          <DialogDescription className="text-navy-400">
            Preencha as informações do imóvel abaixo.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh] pr-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Basic Info */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-navy-300">Informações Básicas</h3>

                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-navy-200">Título</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Ex: Casa moderna com vista para o mar"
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
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-navy-200">Descrição</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Descreva os detalhes do imóvel..."
                          className="bg-navy-800 border-navy-700 text-white min-h-24"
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
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-navy-200">Preço (R$)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="500000"
                            className="bg-navy-800 border-navy-700 text-white"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="property_type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-navy-200">Tipo</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-navy-800 border-navy-700 text-white">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-navy-800 border-navy-700">
                            <SelectItem value="casa">Casa</SelectItem>
                            <SelectItem value="apartamento">Apartamento</SelectItem>
                            <SelectItem value="terreno">Terreno</SelectItem>
                            <SelectItem value="comercial">Comercial</SelectItem>
                            <SelectItem value="rural">Rural</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="operation_type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-navy-200">Operação *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-navy-800 border-navy-700 text-white">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-navy-800 border-navy-700">
                            <SelectItem value="venda">🟢 Venda</SelectItem>
                            <SelectItem value="locacao">🔵 Locação</SelectItem>
                            <SelectItem value="venda_e_locacao">🟣 Venda e Locação</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-navy-200">Status</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-navy-800 border-navy-700 text-white">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-navy-800 border-navy-700">
                            <SelectItem value="disponivel">Disponível</SelectItem>
                            <SelectItem value="reservado">Reservado</SelectItem>
                            <SelectItem value="vendido">Vendido</SelectItem>
                            <SelectItem value="alugado">Alugado</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="featured"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border border-navy-700 p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-navy-200">Destaque</FormLabel>
                        <FormDescription className="text-navy-500">
                          Mostrar este imóvel na seção de destaques do site
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              {/* Location */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-navy-300">Localização</h3>

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-navy-200">Endereço</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Rua, número"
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
                    name="neighborhood"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-navy-200">Bairro</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Bairro"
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
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-navy-200">Cidade</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Cidade"
                            className="bg-navy-800 border-navy-700 text-white"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-navy-200">Estado</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="SP"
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
                    name="zipcode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-navy-200">CEP</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="00000-000"
                            className="bg-navy-800 border-navy-700 text-white"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Details */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-navy-300">Detalhes</h3>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <FormField
                    control={form.control}
                    name="bedrooms"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-navy-200">Quartos</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            className="bg-navy-800 border-navy-700 text-white"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="bathrooms"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-navy-200">Banheiros</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            className="bg-navy-800 border-navy-700 text-white"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="parking_spots"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-navy-200">Vagas</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            className="bg-navy-800 border-navy-700 text-white"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="area_total"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-navy-200">Área (m²)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            className="bg-navy-800 border-navy-700 text-white"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Owner Info (Private - CRM Only) */}
              <div className="space-y-4 p-4 rounded-lg border border-amber-500/30 bg-amber-500/5">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-medium text-amber-400">🔒 Dados do Proprietário</h3>
                  <span className="text-xs text-amber-500/70">(Visível apenas no CRM)</span>
                </div>

                <FormField
                  control={form.control}
                  name="owner_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-navy-200">Nome do Proprietário</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Nome completo"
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
                    name="owner_phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-navy-200">Telefone</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="(00) 00000-0000"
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
                    name="owner_email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-navy-200">Email</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="email@exemplo.com"
                            className="bg-navy-800 border-navy-700 text-white"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Features */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-navy-300">Características</h3>

                <div className="flex gap-2">
                  <Input
                    placeholder="Ex: Piscina, Academia..."
                    value={newFeature}
                    onChange={(e) => setNewFeature(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                    className="bg-navy-800 border-navy-700 text-white"
                  />
                  <Button type="button" variant="outline" onClick={addFeature}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {form.watch('features').map((feature, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-navy-800 rounded-full text-sm text-navy-200"
                    >
                      {feature}
                      <button
                        type="button"
                        onClick={() => removeFeature(index)}
                        className="text-navy-500 hover:text-red-400"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Images Upload */}
              <ImageUpload
                images={form.watch('images')}
                onImagesChange={handleImagesChange}
                maxImages={20}
                folder="properties"
              />

              {/* Submit */}
              <div className="flex justify-end gap-3 pt-4 border-t border-navy-700">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => onOpenChange(false)}
                  className="text-navy-300"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="bg-gold-500 hover:bg-gold-600 text-navy-900"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Salvando...
                    </>
                  ) : property ? (
                    'Salvar Alterações'
                  ) : (
                    'Cadastrar Imóvel'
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

export default PropertyFormDialog;
