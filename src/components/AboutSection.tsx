import { Shield, Award, Users, Headphones } from "lucide-react";

const features = [
  { icon: Shield, title: "Segurança", desc: "Transações seguras e transparentes em todas as etapas." },
  { icon: Award, title: "Qualidade", desc: "Imóveis selecionados com os mais altos padrões." },
  { icon: Users, title: "Experiência", desc: "Mais de 15 anos no mercado imobiliário brasileiro." },
  { icon: Headphones, title: "Suporte", desc: "Atendimento personalizado do início ao fim." },
];

const AboutSection = () => (
  <section id="sobre" className="py-24 px-6 bg-secondary/50">
    <div className="container mx-auto">
      <div className="text-center mb-16">
        <p className="text-accent text-sm font-medium tracking-widest uppercase mb-3">Quem somos</p>
        <h2 className="text-3xl md:text-5xl font-display font-bold text-foreground mb-4">
          Por que a <span className="text-gradient">Blue Imóveis</span>?
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Somos especialistas em conectar pessoas aos imóveis perfeitos, com atendimento exclusivo e curadoria rigorosa.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((f, i) => (
          <div key={i} className="glass-card rounded-2xl p-8 text-center group hover:-translate-y-1">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5 group-hover:bg-primary/20 transition-colors">
              <f.icon className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-display font-semibold text-foreground mb-2">{f.title}</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default AboutSection;
