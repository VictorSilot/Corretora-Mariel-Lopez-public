import { motion } from "framer-motion";
import { Heart, Shield, Users, Award } from "lucide-react";
import { useCompanySettings } from "@/hooks/useCompanySettings";
import { Skeleton } from "@/components/ui/skeleton";

const values = [
  { icon: Shield, label: "Transparência" },
  { icon: Heart, label: "Dedicação" },
  { icon: Users, label: "Compromisso" },
  { icon: Award, label: "Excelência" },
];

export function AboutSection() {
  const { data: settingsData, isLoading } = useCompanySettings();
  const settings = settingsData?.settings || {};

  const title = settings.about_title || "Conheça Mariel López";
  const text = settings.about_text || "";
  const secondary = settings.about_secondary || "";
  const image = settings.about_image || "";

  if (isLoading) {
    return (
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <Skeleton className="aspect-square rounded-2xl" />
            <div className="space-y-4">
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-muted/30" id="sobre">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Image / Avatar */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            {image ? (
              <img
                src={image}
                alt="Mariel López"
                className="w-full aspect-square object-cover rounded-2xl shadow-elegant"
              />
            ) : (
              <div className="w-full aspect-square bg-gradient-to-br from-primary/10 via-secondary/20 to-primary/5 rounded-2xl shadow-elegant flex items-center justify-center">
                <div className="text-center p-8">
                  <div className="h-32 w-32 mx-auto rounded-full gradient-gold shadow-gold flex items-center justify-center mb-6">
                    <span className="text-5xl font-display font-bold text-primary">ML</span>
                  </div>
                  <h3 className="text-2xl font-display font-bold text-primary">Mariel López</h3>
                  <p className="text-muted-foreground mt-2">Corretora de Imóveis</p>
                </div>
              </div>
            )}
            
            {/* Decorative elements */}
            <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-secondary/20 rounded-2xl -z-10" />
            <div className="absolute -top-6 -left-6 w-16 h-16 bg-primary/10 rounded-xl -z-10" />
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-6">
              <Heart className="h-4 w-4" />
              Atendimento Humanizado
            </span>

            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-6">
              {title}
            </h2>

            <div className="space-y-4 text-muted-foreground leading-relaxed mb-8">
              {text.split('\n\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            {secondary && (
              <p className="text-sm text-primary font-medium bg-primary/5 p-4 rounded-lg mb-8">
                {secondary}
              </p>
            )}

            {/* Values */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {values.map((value, index) => {
                const Icon = value.icon;
                return (
                  <motion.div
                    key={value.label}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: 0.3 + index * 0.1 }}
                    className="text-center p-4 rounded-xl bg-background shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="h-10 w-10 mx-auto rounded-lg bg-secondary/10 flex items-center justify-center mb-2">
                      <Icon className="h-5 w-5 text-secondary" />
                    </div>
                    <span className="text-sm font-medium text-foreground">{value.label}</span>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
