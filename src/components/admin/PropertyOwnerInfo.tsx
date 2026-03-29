import { Phone, Mail, MessageSquare, User, Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tables } from '@/integrations/supabase/types';

type Property = Tables<'properties'>;

interface PropertyOwnerInfoProps {
  property: Property;
}

const PropertyOwnerInfo = ({ property }: PropertyOwnerInfoProps) => {
  const hasOwnerInfo = property.owner_name || property.owner_phone || property.owner_email;

  if (!hasOwnerInfo) {
    return (
      <Card className="bg-navy-800/50 border-navy-700">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-navy-300 flex items-center gap-2">
            <Lock className="w-4 h-4" />
            Dados do Proprietário
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-navy-500 text-sm">
            Nenhum dado do proprietário cadastrado.
          </p>
        </CardContent>
      </Card>
    );
  }

  const formatPhoneForWhatsApp = (phone: string) => {
    return phone.replace(/\D/g, '');
  };

  return (
    <Card className="bg-navy-800/50 border-navy-700 border-l-4 border-l-amber-500">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-amber-400 flex items-center gap-2">
          <Lock className="w-4 h-4" />
          Dados do Proprietário (CRM)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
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
      </CardContent>
    </Card>
  );
};

export default PropertyOwnerInfo;
