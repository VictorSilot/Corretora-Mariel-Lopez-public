import { motion } from "framer-motion";
import { Phone, MessageCircle, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCompanySettings, formatWhatsAppLink } from "@/hooks/useCompanySettings";

export function CTASection() {
  const { data: settingsData } = useCompanySettings();
  const settings = settingsData?.settings || {};

  const phone = settings.phone || "67992040452";
  const whatsapp = settings.whatsapp || phone;
  const whatsappLink = formatWhatsAppLink(whatsapp, "Olá! Gostaria de mais informações sobre imóveis.");

  return (
    <section className="py-20 bg-primary relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      <div className="container mx-auto px-4 relative">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/20 text-secondary text-sm font-medium mb-6">
              <Calendar className="h-4 w-4" />
              Atendimento personalizado
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-primary-foreground mb-6"
          >
            Pronto para encontrar seu{" "}
            <span className="text-gradient-gold">novo lar?</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-primary-foreground/80 mb-10 leading-relaxed"
          >
            Estou pronta para ajudá-lo a encontrar o imóvel ideal. 
            Entre em contato agora e agende uma visita.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
              <Button 
                size="lg" 
                className="w-full sm:w-auto font-semibold shadow-lg hover:opacity-90"
                style={{ backgroundColor: '#25D366', color: '#ffffff' }}
              >
                <MessageCircle className="h-5 w-5 mr-2" />
                Falar no WhatsApp
              </Button>
            </a>
            <a href={`tel:+55${phone.replace(/\D/g, "")}`}>
              <Button 
                size="lg" 
                className="w-full sm:w-auto gradient-gold text-primary font-semibold shadow-gold hover:opacity-90"
              >
                <Phone className="h-5 w-5 mr-2" />
                Ligar Agora
              </Button>
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
