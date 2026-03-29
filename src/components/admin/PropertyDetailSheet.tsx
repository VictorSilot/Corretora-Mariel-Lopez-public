import { useState } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  MapPin,
  Bed,
  Bath,
  Car,
  Maximize,
  Edit,
  Trash2,
  ExternalLink,
  Phone,
  Mail,
  MessageSquare,
  User,
  Lock,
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
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tables } from '@/integrations/supabase/types';
import { useAuth } from '@/hooks/useAuth';

type Property = Tables<'properties'>;

interface PropertyDetailSheetProps {
  property: Property | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (property: Property) => void;
  onDelete: (property: Property) => void;
}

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

const PropertyDetailSheet = ({
  property,
  open,
  onOpenChange,
  onEdit,
  onDelete,
}: PropertyDetailSheetProps) => {
  const { isAdmin } = useAuth();

  if (!property) return null;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatPhoneForWhatsApp = (phone: string) => {
    return phone.replace(/\D/g, '');
  };

  const hasOwnerInfo = property.owner_name || property.owner_phone || property.owner_email;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="bg-navy-900 border-navy-700 w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="text-white flex items-center justify-between">
            <span className="line-clamp-1 pr-4">{property.title}</span>
            <div className="flex gap-2 flex-shrink-0">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onEdit(property)}
                className="text-navy-400 hover:text-white"
              >
                <Edit className="w-4 h-4" />
              </Button>
              {isAdmin && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onDelete(property)}
                  className="text-destructive hover:text-destructive/80"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </SheetTitle>
          <SheetDescription className="text-navy-400">
            Cadastrado em {format(new Date(property.created_at), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-120px)] mt-6 pr-4">
          <div className="space-y-6">
            {/* Main Image */}
            {property.images && property.images.length > 0 && (
              <div className="rounded-lg overflow-hidden">
                <img
                  src={property.images[0]}
                  alt={property.title}
                  className="w-full h-48 object-cover"
                />
              </div>
            )}

            {/* Status & Price */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge className={statusColors[property.status]}>
                  {statusLabels[property.status]}
                </Badge>
                <Badge variant="outline" className="text-navy-400 border-navy-700">
                  {typeLabels[property.property_type]}
                </Badge>
              </div>
              <p className="text-2xl font-bold text-primary">
                {formatPrice(Number(property.price))}
              </p>
            </div>

            <Separator className="bg-navy-700" />

            {/* Location */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-navy-300">Localização</h3>
              <div className="flex items-start gap-3 text-navy-200">
                <MapPin className="w-4 h-4 text-navy-500 mt-1" />
                <div>
                  <p>{property.address}</p>
                  <p className="text-navy-400">
                    {property.neighborhood && `${property.neighborhood}, `}
                    {property.city} - {property.state}
                  </p>
                  {property.zipcode && (
                    <p className="text-navy-500 text-sm">CEP: {property.zipcode}</p>
                  )}
                </div>
              </div>
            </div>

            <Separator className="bg-navy-700" />

            {/* Details */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-navy-300">Detalhes</h3>
              <div className="grid grid-cols-2 gap-4">
                {property.bedrooms !== null && property.bedrooms > 0 && (
                  <div className="flex items-center gap-2 text-navy-200">
                    <Bed className="w-4 h-4 text-navy-500" />
                    <span>{property.bedrooms} quarto(s)</span>
                  </div>
                )}
                {property.bathrooms !== null && property.bathrooms > 0 && (
                  <div className="flex items-center gap-2 text-navy-200">
                    <Bath className="w-4 h-4 text-navy-500" />
                    <span>{property.bathrooms} banheiro(s)</span>
                  </div>
                )}
                {property.parking_spots !== null && property.parking_spots > 0 && (
                  <div className="flex items-center gap-2 text-navy-200">
                    <Car className="w-4 h-4 text-navy-500" />
                    <span>{property.parking_spots} vaga(s)</span>
                  </div>
                )}
                {property.area_total && (
                  <div className="flex items-center gap-2 text-navy-200">
                    <Maximize className="w-4 h-4 text-navy-500" />
                    <span>{property.area_total}m² total</span>
                  </div>
                )}
                {property.area_built && (
                  <div className="flex items-center gap-2 text-navy-200">
                    <Maximize className="w-4 h-4 text-navy-500" />
                    <span>{property.area_built}m² construído</span>
                  </div>
                )}
              </div>
            </div>

            {/* Features */}
            {property.features && property.features.length > 0 && (
              <>
                <Separator className="bg-navy-700" />
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-navy-300">Características</h3>
                  <div className="flex flex-wrap gap-2">
                    {property.features.map((feature, index) => (
                      <Badge
                        key={index}
                        variant="outline"
                        className="text-navy-300 border-navy-600"
                      >
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Description */}
            {property.description && (
              <>
                <Separator className="bg-navy-700" />
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-navy-300">Descrição</h3>
                  <p className="text-navy-400 text-sm whitespace-pre-wrap">
                    {property.description}
                  </p>
                </div>
              </>
            )}

            <Separator className="bg-navy-700" />

            {/* Owner Info (CRM Only) */}
            <Card className="bg-navy-800/50 border-navy-700 border-l-4 border-l-amber-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-amber-400 flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Dados do Proprietário (CRM)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {!hasOwnerInfo ? (
                  <p className="text-navy-500 text-sm">
                    Nenhum dado do proprietário cadastrado.
                  </p>
                ) : (
                  <>
                    {property.owner_name && (
                      <div className="flex items-center gap-3 text-navy-200">
                        <User className="w-4 h-4 text-navy-500" />
                        <span>{property.owner_name}</span>
                      </div>
                    )}

                    {property.owner_phone && (
                      <div className="flex items-center gap-2">
                        <a
                          href={`tel:${property.owner_phone}`}
                          className="flex items-center gap-3 flex-1 p-2 rounded-lg bg-navy-700/50 hover:bg-navy-700 transition-colors text-navy-200"
                        >
                          <Phone className="w-4 h-4 text-navy-500" />
                          <span>{property.owner_phone}</span>
                        </a>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-green-400 hover:text-green-300 hover:bg-green-500/10"
                          asChild
                        >
                          <a
                            href={`https://wa.me/${formatPhoneForWhatsApp(property.owner_phone)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <MessageSquare className="w-4 h-4" />
                          </a>
                        </Button>
                      </div>
                    )}

                    {property.owner_email && (
                      <a
                        href={`mailto:${property.owner_email}`}
                        className="flex items-center gap-3 p-2 rounded-lg bg-navy-700/50 hover:bg-navy-700 transition-colors text-navy-200"
                      >
                        <Mail className="w-4 h-4 text-navy-500" />
                        <span>{property.owner_email}</span>
                      </a>
                    )}
                  </>
                )}
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                className="flex-1 border-navy-700 text-navy-300 hover:text-white"
                onClick={() => window.open(`/imoveis/${property.id}`, '_blank')}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Ver no Site
              </Button>
              <Button
                className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                onClick={() => onEdit(property)}
              >
                <Edit className="w-4 h-4 mr-2" />
                Editar
              </Button>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};

export default PropertyDetailSheet;
