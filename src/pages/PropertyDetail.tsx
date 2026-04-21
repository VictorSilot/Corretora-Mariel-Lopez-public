import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, Heart, Share2, MapPin, Bed, Bath, Car, Maximize, 
  Calendar, CheckCircle, Phone, MessageCircle, ChevronLeft, ChevronRight,
  Home, Building
} from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { leadFormSchema } from "@/lib/validations/lead";

const statusLabels: Record<string, { label: string; className: string }> = {
  disponivel: { label: "Disponível", className: "bg-green-500/10 text-green-600 border-green-500/20" },
  reservado: { label: "Reservado", className: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20" },
  vendido: { label: "Vendido", className: "bg-red-500/10 text-red-600 border-red-500/20" },
  alugado: { label: "Alugado", className: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
};

const typeLabels: Record<string, string> = {
  casa: "Casa",
  apartamento: "Apartamento",
  terreno: "Terreno",
  comercial: "Comercial",
  rural: "Rural",
};

export default function PropertyDetail() {
  const { id } = useParams();
  const [currentImage, setCurrentImage] = useState(0);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: property, isLoading } = useQuery({
    queryKey: ["property", id],
    queryFn: async () => {
      // Usa view pública que não expõe dados sensíveis de proprietários
      const { data, error } = await supabase
        .from("properties_public")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  // Registrar visualização para alimentar o destaque inteligente
  useEffect(() => {
    if (!id) return;
    let sessionId = localStorage.getItem("visitor_session_id");
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      localStorage.setItem("visitor_session_id", sessionId);
    }
    supabase.rpc("register_property_view", {
      _property_id: id,
      _session_id: sessionId,
    }).then(({ error }) => {
      if (error) console.error("register_property_view error:", error);
    });
  }, [id]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    
    if (!property) return;

    // Validate with Zod
    const result = leadFormSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as string] = err.message;
        }
      });
      setErrors(fieldErrors);
      toast({
        title: "Dados inválidos",
        description: Object.values(fieldErrors)[0],
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from("leads").insert({
        name: result.data.name,
        phone: result.data.phone,
        email: result.data.email || null,
        notes: result.data.message || null,
        property_id: property.id,
        source: "site" as const,
        status: "novo" as const,
      });

      if (error) throw error;

      toast({
        title: "Mensagem enviada!",
        description: "Em breve entraremos em contato.",
      });

      setFormData({ name: "", phone: "", email: "", message: "" });
    } catch (error) {
      toast({
        title: "Erro ao enviar",
        description: "Tente novamente mais tarde.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-[60vh] w-full rounded-xl mb-8" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-32 w-full" />
            </div>
            <Skeleton className="h-96" />
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (!property) {
    return (
      <PublicLayout>
        <div className="container mx-auto px-4 py-20 text-center">
          <Building className="h-20 w-20 mx-auto text-muted-foreground/30 mb-6" />
          <h1 className="text-2xl font-bold mb-4">Imóvel não encontrado</h1>
          <p className="text-muted-foreground mb-8">
            O imóvel que você está procurando não existe ou foi removido.
          </p>
          <Link to="/imoveis">
            <Button>Ver Imóveis Disponíveis</Button>
          </Link>
        </div>
      </PublicLayout>
    );
  }

  const images = property.images?.length 
    ? property.images 
    : ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80"];
  
  const status = statusLabels[property.status] || statusLabels.disponivel;

  return (
    <PublicLayout>
      {/* Image Gallery */}
      <section className="relative h-[60vh] min-h-[400px] bg-muted overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.img
            key={currentImage}
            src={images[currentImage]}
            alt={property.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full object-cover"
          />
        </AnimatePresence>

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />

        {/* Back Button */}
        <Link
          to="/imoveis"
          className="absolute top-4 left-4 z-10"
        >
          <Button variant="secondary" size="sm" className="gap-2 glass">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        </Link>

        {/* Actions */}
        <div className="absolute top-4 right-4 z-10 flex gap-2">
          <Button variant="secondary" size="icon" className="glass">
            <Heart className="h-5 w-5" />
          </Button>
          <Button variant="secondary" size="icon" className="glass">
            <Share2 className="h-5 w-5" />
          </Button>
        </div>

        {/* Navigation */}
        {images.length > 1 && (
          <>
            <Button
              variant="secondary"
              size="icon"
              className="absolute left-4 top-1/2 -translate-y-1/2 glass"
              onClick={() => setCurrentImage((prev) => (prev === 0 ? images.length - 1 : prev - 1))}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              className="absolute right-4 top-1/2 -translate-y-1/2 glass"
              onClick={() => setCurrentImage((prev) => (prev === images.length - 1 ? 0 : prev + 1))}
            >
              <ChevronRight className="h-5 w-5" />
            </Button>

            {/* Thumbnails */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
              {images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImage(index)}
                  className={`h-16 w-24 rounded-lg overflow-hidden border-2 transition-all ${
                    index === currentImage ? "border-white" : "border-transparent opacity-70"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Header */}
              <div>
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <Badge className={`${status.className} border`}>
                    {status.label}
                  </Badge>
                  <Badge variant="secondary">
                    {typeLabels[property.property_type] || property.property_type}
                  </Badge>
                </div>

                <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
                  {property.title}
                </h1>

                <div className="flex items-center gap-2 text-muted-foreground mb-6">
                  <MapPin className="h-5 w-5 text-secondary" />
                  <span>
                    {property.address}
                    {property.neighborhood && `, ${property.neighborhood}`}
                    {` - ${property.city}, ${property.state}`}
                  </span>
                </div>

                <div className="text-4xl font-bold text-gradient-gold">
                  {formatPrice(property.price)}
                </div>
              </div>

              {/* Features */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {property.bedrooms && (
                  <div className="bg-muted rounded-xl p-4 text-center">
                    <Bed className="h-6 w-6 mx-auto text-secondary mb-2" />
                    <div className="font-semibold">{property.bedrooms}</div>
                    <div className="text-sm text-muted-foreground">Quartos</div>
                  </div>
                )}
                {property.bathrooms && (
                  <div className="bg-muted rounded-xl p-4 text-center">
                    <Bath className="h-6 w-6 mx-auto text-secondary mb-2" />
                    <div className="font-semibold">{property.bathrooms}</div>
                    <div className="text-sm text-muted-foreground">Banheiros</div>
                  </div>
                )}
                {property.parking_spots && (
                  <div className="bg-muted rounded-xl p-4 text-center">
                    <Car className="h-6 w-6 mx-auto text-secondary mb-2" />
                    <div className="font-semibold">{property.parking_spots}</div>
                    <div className="text-sm text-muted-foreground">Vagas</div>
                  </div>
                )}
                {property.area_total && (
                  <div className="bg-muted rounded-xl p-4 text-center">
                    <Maximize className="h-6 w-6 mx-auto text-secondary mb-2" />
                    <div className="font-semibold">{property.area_total}m²</div>
                    <div className="text-sm text-muted-foreground">Área Total</div>
                  </div>
                )}
              </div>

              {/* Description */}
              {property.description && (
                <Card>
                  <CardHeader>
                    <CardTitle>Descrição</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                      {property.description}
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Features List */}
              {property.features && property.features.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Características</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {property.features.map((feature, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <CheckCircle className="h-5 w-5 text-secondary" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Contact Form */}
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Interessado neste imóvel?</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="name">Nome *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        maxLength={100}
                        className={errors.name ? "border-destructive" : ""}
                      />
                      {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
                    </div>
                    <div>
                      <Label htmlFor="phone">Telefone *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        maxLength={15}
                        className={errors.phone ? "border-destructive" : ""}
                      />
                      {errors.phone && <p className="text-xs text-destructive mt-1">{errors.phone}</p>}
                    </div>
                    <div>
                      <Label htmlFor="email">E-mail</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        maxLength={255}
                        className={errors.email ? "border-destructive" : ""}
                      />
                      {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
                    </div>
                    <div>
                      <Label htmlFor="message">Mensagem</Label>
                      <Textarea
                        id="message"
                        rows={3}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Gostaria de agendar uma visita..."
                        maxLength={2000}
                        className={errors.message ? "border-destructive" : ""}
                      />
                      {errors.message && <p className="text-xs text-destructive mt-1">{errors.message}</p>}
                    </div>
                    <Button type="submit" className="w-full gradient-gold text-primary font-semibold" disabled={isSubmitting}>
                      {isSubmitting ? "Enviando..." : "Enviar Mensagem"}
                    </Button>
                  </form>

                  <div className="mt-6 pt-6 border-t space-y-3">
                    <a 
                      href={`https://wa.me/5511999999999?text=Olá! Tenho interesse no imóvel: ${property.title}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block"
                    >
                      <Button variant="outline" className="w-full gap-2">
                        <MessageCircle className="h-5 w-5" />
                        Falar no WhatsApp
                      </Button>
                    </a>
                    <a href="tel:+5511999999999" className="block">
                      <Button variant="outline" className="w-full gap-2">
                        <Phone className="h-5 w-5" />
                        Ligar Agora
                      </Button>
                    </a>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
