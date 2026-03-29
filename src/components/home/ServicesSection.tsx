import { useState } from "react";
import { motion } from "framer-motion";
import { Gavel, Building2, ArrowRight, Award, Scale, FileCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCompanySettings } from "@/hooks/useCompanySettings";
import { ServiceRequestDialog } from "./ServiceRequestDialog";

interface Service {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  description: string;
  situations: string[];
  registrationKey: "creci" | "cnai";
  registrationLabel: string;
  registrationIcon: React.ElementType;
}

const services: Service[] = [
  {
    id: "corretora",
    title: "Corretora Pública",
    subtitle: "Compra, Venda e Locação de Imóveis",
    icon: Building2,
    description: "Serviço completo de intermediação imobiliária, auxiliando na compra, venda e locação de imóveis residenciais, comerciais e rurais.",
    situations: [
      "Comprar ou vender um imóvel",
      "Alugar um imóvel residencial ou comercial",
      "Avaliar o valor de mercado de uma propriedade",
      "Regularizar documentação imobiliária",
    ],
    registrationKey: "creci",
    registrationLabel: "Registro CRECI",
    registrationIcon: Award,
  },
  {
    id: "perita",
    title: "Perita Judicial Imobiliária",
    subtitle: "Avaliações Técnicas e Perícias",
    icon: Gavel,
    description: "Elaboração de laudos técnicos e perícias imobiliárias para processos judiciais, inventários, partilhas e disputas de valores.",
    situations: [
      "Processos judiciais envolvendo imóveis",
      "Inventários e partilhas de bens",
      "Contestação de valores de IPTU ou ITBI",
      "Disputas sobre valores de aluguel ou compra",
    ],
    registrationKey: "cnai",
    registrationLabel: "Registro CNAI",
    registrationIcon: Scale,
  },
];

export function ServicesSection() {
  const { data: settingsData } = useCompanySettings();
  const settings = settingsData?.settings || {};
  const whatsapp = settings.whatsapp || settings.phone || "67992040452";
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleServiceClick = (service: Service) => {
    setSelectedService(service);
    setDialogOpen(true);
  };

  return (
    <section className="py-20 bg-background" id="servicos">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-4">
            <Award className="h-4 w-4" />
            Serviços Profissionais
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            Como posso te <span className="text-gradient-gold">ajudar?</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Escolha o serviço que melhor atende às suas necessidades
          </p>
        </motion.div>

        {/* Services Grid */}
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="group"
              >
                <div className="h-full bg-card rounded-2xl border border-border/50 p-8 shadow-elegant hover:shadow-gold transition-all duration-300 hover:border-secondary/30">
                  {/* Icon & Title */}
                  <div className="flex items-start gap-4 mb-6">
                    <div className="h-14 w-14 rounded-xl gradient-gold shadow-gold flex items-center justify-center flex-shrink-0">
                      <Icon className="h-7 w-7 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-display font-bold text-foreground group-hover:text-secondary transition-colors">
                        {service.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">{service.subtitle}</p>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    {service.description}
                  </p>

                  {/* When to hire */}
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                      <FileCheck className="h-4 w-4 text-secondary" />
                      Quando contratar:
                    </h4>
                    <ul className="space-y-2">
                      {service.situations.map((situation, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <ArrowRight className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                          {situation}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Registration Badge */}
                  <div className="flex items-center gap-2 mb-6 p-3 bg-primary/5 rounded-lg">
                    <service.registrationIcon className="h-5 w-5 text-secondary" />
                    <div>
                      <p className="text-xs text-muted-foreground">{service.registrationLabel}</p>
                      <p className="text-sm font-semibold text-foreground">
                        {settings[service.registrationKey] || `${service.registrationLabel} não configurado`}
                      </p>
                    </div>
                  </div>

                  {/* CTA Button */}
                  <Button
                    onClick={() => handleServiceClick(service)}
                    className="w-full gradient-gold text-primary font-semibold shadow-gold hover:opacity-90 h-12"
                  >
                    Solicitar Este Serviço
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <ServiceRequestDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        service={selectedService}
        whatsapp={whatsapp}
      />
    </section>
  );
}
