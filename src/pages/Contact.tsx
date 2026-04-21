import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Phone, Mail, MapPin, Clock, MessageCircle, Send } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { leadFormSchema } from "@/lib/validations/lead";
import { useCompanySettings, formatWhatsAppLink, formatPhoneDisplay } from "@/hooks/useCompanySettings";

export default function Contact() {
  const { data: settingsData } = useCompanySettings();
  const settings = settingsData?.settings || {};
  
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const contactInfo = useMemo(() => [
    {
      icon: Phone,
      title: "Telefone",
      content: formatPhoneDisplay(settings.phone || "67992040452"),
      link: `tel:+55${(settings.phone || "67992040452").replace(/\D/g, "")}`,
    },
    {
      icon: Mail,
      title: "E-mail",
      content: settings.email || "mariellopez@creci.org.br",
      link: `mailto:${settings.email || "mariellopez@creci.org.br"}`,
    },
    {
      icon: MapPin,
      title: "Endereço",
      content: settings.address || "Cidade, MS",
      link: "https://maps.google.com",
    },
    {
      icon: Clock,
      title: "Horário",
      content: settings.business_hours || "Seg-Sex: 8h-18h | Sáb: 8h-12h",
      link: null,
    },
  ], [settings]);

  const whatsappLink = formatWhatsAppLink(settings.whatsapp || "67992040452");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    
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
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-primary py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-3xl md:text-4xl font-display font-bold text-primary-foreground mb-4">
              Entre em <span className="text-gradient-gold">Contato</span>
            </h1>
            <p className="text-primary-foreground/70 max-w-2xl mx-auto">
              Estamos prontos para ajudá-lo a encontrar o imóvel ideal. 
              Fale conosco!
            </p>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h2 className="text-2xl font-display font-bold mb-6">
                Informações de Contato
              </h2>

              <div className="grid sm:grid-cols-2 gap-4 mb-8">
                {contactInfo.map((info, index) => {
                  const Icon = info.icon;
                  const Wrapper = info.link ? "a" : "div";
                  const wrapperProps = info.link 
                    ? { href: info.link, target: "_blank", rel: "noopener noreferrer" }
                    : {};

                  return (
                    <Wrapper key={index} {...wrapperProps}>
                      <Card className="h-full hover:border-secondary/30 transition-colors cursor-pointer">
                        <CardContent className="p-6">
                          <div className="flex items-start gap-4">
                            <div className="h-12 w-12 rounded-xl bg-secondary/10 flex items-center justify-center flex-shrink-0">
                              <Icon className="h-6 w-6 text-secondary" />
                            </div>
                            <div>
                              <h3 className="font-semibold mb-1">{info.title}</h3>
                              <p className="text-sm text-muted-foreground">
                                {info.content}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Wrapper>
                  );
                })}
              </div>

              {/* WhatsApp CTA */}
              <Card className="bg-green-600 border-green-600">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-xl bg-white/20 flex items-center justify-center">
                        <MessageCircle className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white">
                          Atendimento Rápido
                        </h3>
                        <p className="text-sm text-white/80">
                          Resposta em até 5 minutos
                        </p>
                      </div>
                    </div>
                    <a
                      href={whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button className="bg-white text-green-600 hover:bg-white/90">
                        Abrir WhatsApp
                      </Button>
                    </a>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardContent className="p-8">
                  <h2 className="text-2xl font-display font-bold mb-6">
                    Envie uma Mensagem
                  </h2>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid sm:grid-cols-2 gap-4">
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
                      <Label htmlFor="message">Mensagem *</Label>
                      <Textarea
                        id="message"
                        rows={5}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Como podemos ajudá-lo?"
                        maxLength={2000}
                        className={errors.message ? "border-destructive" : ""}
                      />
                      {errors.message && <p className="text-xs text-destructive mt-1">{errors.message}</p>}
                    </div>
                    <Button 
                      type="submit" 
                      className="w-full gradient-gold text-primary font-semibold"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        "Enviando..."
                      ) : (
                        <>
                          <Send className="h-5 w-5 mr-2" />
                          Enviar Mensagem
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
