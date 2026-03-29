import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  MoreVertical,
  Home,
  MapPin,
  Bed,
  Bath,
  Car,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import AdminLayout from '@/components/admin/AdminLayout';
import PropertyFormDialog from '@/components/admin/PropertyFormDialog';
import PropertyDetailSheet from '@/components/admin/PropertyDetailSheet';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from '@/integrations/supabase/types';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

type Property = Tables<'properties'>;

const statusColors: Record<string, string> = {
  disponivel: 'bg-green-500/20 text-green-400',
  reservado: 'bg-yellow-500/20 text-yellow-400',
  vendido: 'bg-blue-500/20 text-blue-400',
  alugado: 'bg-purple-500/20 text-purple-400',
};

const statusLabels: Record<string, string> = {
  disponivel: 'Disponível',
  reservado: 'Reservado',
  vendido: 'Vendido',
  alugado: 'Alugado',
};

const typeLabels: Record<string, string> = {
  casa: 'Casa',
  apartamento: 'Apartamento',
  terreno: 'Terreno',
  comercial: 'Comercial',
  rural: 'Rural',
};

const operationLabels: Record<string, string> = {
  venda: 'Venda',
  locacao: 'Locação',
};

const AdminProperties = () => {
  const { toast } = useToast();
  const { isAdmin } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [propertyToDelete, setPropertyToDelete] = useState<Property | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [detailSheetOpen, setDetailSheetOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProperties(data || []);
    } catch (error) {
      console.error('Error fetching properties:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar os imóveis.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!propertyToDelete) return;

    setDeleting(true);
    try {
      const { error } = await supabase
        .from('properties')
        .delete()
        .eq('id', propertyToDelete.id);

      if (error) throw error;

      setProperties(properties.filter((p) => p.id !== propertyToDelete.id));
      toast({
        title: 'Imóvel excluído',
        description: 'O imóvel foi removido com sucesso.',
      });
    } catch (error) {
      console.error('Error deleting property:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível excluir o imóvel.',
        variant: 'destructive',
      });
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
      setPropertyToDelete(null);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const filteredProperties = properties.filter((property) => {
    const matchesSearch =
      property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.city.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || property.status === statusFilter;
    const matchesType = typeFilter === 'all' || property.property_type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold text-white">Imóveis</h1>
            <p className="text-navy-400">Gerencie seu portfólio de imóveis</p>
          </div>
          <Button
            className="bg-gold-500 hover:bg-gold-600 text-navy-900"
            onClick={() => {
              setEditingProperty(null);
              setFormOpen(true);
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Novo Imóvel
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-500" />
            <Input
              placeholder="Buscar por título, endereço ou cidade..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-navy-900 border-navy-700 text-white placeholder:text-navy-500"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-40 bg-navy-900 border-navy-700 text-white">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent className="bg-navy-800 border-navy-700">
              <SelectItem value="all">Todos Status</SelectItem>
              <SelectItem value="disponivel">Disponível</SelectItem>
              <SelectItem value="reservado">Reservado</SelectItem>
              <SelectItem value="vendido">Vendido</SelectItem>
              <SelectItem value="alugado">Alugado</SelectItem>
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full sm:w-40 bg-navy-900 border-navy-700 text-white">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent className="bg-navy-800 border-navy-700">
              <SelectItem value="all">Todos Tipos</SelectItem>
              <SelectItem value="casa">Casa</SelectItem>
              <SelectItem value="apartamento">Apartamento</SelectItem>
              <SelectItem value="terreno">Terreno</SelectItem>
              <SelectItem value="comercial">Comercial</SelectItem>
              <SelectItem value="rural">Rural</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Properties Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-72 bg-navy-900 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredProperties.length === 0 ? (
          <Card className="bg-navy-900 border-navy-800">
            <CardContent className="py-16 text-center">
              <Home className="w-12 h-12 text-navy-700 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">Nenhum imóvel encontrado</h3>
              <p className="text-navy-400">
                {searchTerm || statusFilter !== 'all' || typeFilter !== 'all'
                  ? 'Tente ajustar os filtros de busca.'
                  : 'Clique em "Novo Imóvel" para cadastrar seu primeiro imóvel.'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProperties.map((property, index) => (
              <motion.div
                key={property.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card 
                  className="bg-navy-900 border-navy-800 overflow-hidden hover:border-navy-700 transition-colors cursor-pointer"
                  onClick={() => {
                    setSelectedProperty(property);
                    setDetailSheetOpen(true);
                  }}
                >
                  <div className="relative h-40">
                    <img
                      src={property.images?.[0] || '/placeholder.svg'}
                      alt={property.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <Badge className={statusColors[property.status]}>
                        {statusLabels[property.status]}
                      </Badge>
                      {property.featured && (
                        <Badge className="bg-gold-500/20 text-gold-400">Destaque</Badge>
                      )}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="absolute top-3 right-3 p-1.5 bg-navy-900/80 rounded-lg text-white hover:bg-navy-800">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-navy-800 border-navy-700">
                        <DropdownMenuItem
                          onClick={() => window.open(`/imoveis/${property.id}`, '_blank')}
                          className="text-navy-200 focus:text-white focus:bg-navy-700"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Ver no site
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setEditingProperty(property);
                            setFormOpen(true);
                          }}
                          className="text-navy-200 focus:text-white focus:bg-navy-700"
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        {isAdmin && (
                          <DropdownMenuItem
                            onClick={() => {
                              setPropertyToDelete(property);
                              setDeleteDialogOpen(true);
                            }}
                            className="text-red-400 focus:text-red-300 focus:bg-navy-700"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Excluir
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-gold-500 font-bold text-lg">
                          {formatPrice(Number(property.price))}
                          {(property as any).operation_type === 'locacao' && <span className="text-sm font-normal text-navy-400">/mês</span>}
                        </p>
                        <h3 className="font-medium text-white line-clamp-1">{property.title}</h3>
                        {(property as any).internal_code && (
                          <p className="text-xs text-navy-500 mt-0.5">Cód: {(property as any).internal_code}</p>
                        )}
                      </div>
                      <div className="flex flex-col gap-1 items-end">
                        <Badge variant="outline" className="text-navy-400 border-navy-700 text-xs">
                          {typeLabels[property.property_type]}
                        </Badge>
                        <Badge className={(property as any).operation_type === 'locacao' ? 'bg-purple-500/20 text-purple-400' : 'bg-green-500/20 text-green-400'}>
                          {operationLabels[(property as any).operation_type] || 'Venda'}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-navy-400 mb-3">
                      <MapPin className="w-3.5 h-3.5" />
                      <span className="line-clamp-1">
                        {property.neighborhood ? `${property.neighborhood}, ` : ''}
                        {property.city}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-navy-500">
                      {property.bedrooms !== null && property.bedrooms > 0 && (
                        <span className="flex items-center gap-1">
                          <Bed className="w-4 h-4" />
                          {property.bedrooms}
                        </span>
                      )}
                      {property.bathrooms !== null && property.bathrooms > 0 && (
                        <span className="flex items-center gap-1">
                          <Bath className="w-4 h-4" />
                          {property.bathrooms}
                        </span>
                      )}
                      {property.parking_spots !== null && property.parking_spots > 0 && (
                        <span className="flex items-center gap-1">
                          <Car className="w-4 h-4" />
                          {property.parking_spots}
                        </span>
                      )}
                      {property.area_total && (
                        <span>{property.area_total}m²</span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* Property Form Dialog */}
        <PropertyFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          property={editingProperty}
          onSuccess={() => {
            fetchProperties();
            setFormOpen(false);
            setEditingProperty(null);
          }}
        />

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent className="bg-navy-900 border-navy-700">
            <DialogHeader>
              <DialogTitle className="text-white">Excluir Imóvel</DialogTitle>
              <DialogDescription className="text-navy-400">
                Tem certeza que deseja excluir "{propertyToDelete?.title}"? Esta ação não pode ser
                desfeita.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="ghost"
                onClick={() => setDeleteDialogOpen(false)}
                className="text-navy-300"
              >
                Cancelar
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Excluindo...
                  </>
                ) : (
                  'Excluir'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Property Detail Sheet */}
        <PropertyDetailSheet
          property={selectedProperty}
          open={detailSheetOpen}
          onOpenChange={setDetailSheetOpen}
          onEdit={(property) => {
            setDetailSheetOpen(false);
            setEditingProperty(property);
            setFormOpen(true);
          }}
          onDelete={(property) => {
            setDetailSheetOpen(false);
            setPropertyToDelete(property);
            setDeleteDialogOpen(true);
          }}
        />
      </div>
    </AdminLayout>
  );
};

export default AdminProperties;
