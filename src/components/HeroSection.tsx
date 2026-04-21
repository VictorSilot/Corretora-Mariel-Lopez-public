import { Search, MapPin } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";

const HeroSection = () => {
  return (
    <section id="início" className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <img
        src={heroBg}
        alt="Imóveis de luxo no Brasil"
        className="absolute inset-0 w-full h-full object-cover"
        width={1920}
        height={1080}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-primary/60 via-primary/40 to-background/90" />

      <div className="relative z-10 container mx-auto px-6 text-center">
        <p className="text-primary-foreground/80 text-sm font-medium tracking-widest uppercase mb-4 animate-fade-up" style={{ animationDelay: "0.1s" }}>
          Seu novo lar começa aqui
        </p>
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold text-primary-foreground leading-tight mb-6 animate-fade-up" style={{ animationDelay: "0.2s" }}>
          Encontre o imóvel
          <br />
          <span className="text-accent">dos seus sonhos</span>
        </h1>
        <p className="text-primary-foreground/70 text-lg max-w-xl mx-auto mb-10 animate-fade-up" style={{ animationDelay: "0.3s" }}>
          Propriedades exclusivas nas melhores localizações do Brasil
        </p>

        <div className="glass-dark rounded-2xl p-2 max-w-2xl mx-auto flex flex-col sm:flex-row gap-2 animate-fade-up" style={{ animationDelay: "0.4s" }}>
          <div className="flex items-center gap-2 flex-1 bg-white/10 rounded-xl px-4 py-3">
            <MapPin className="w-5 h-5 text-primary-foreground/50" />
            <input
              type="text"
              placeholder="Cidade, bairro ou endereço..."
              className="bg-transparent text-primary-foreground placeholder:text-primary-foreground/40 outline-none flex-1 text-sm"
            />
          </div>
          <select className="bg-white/10 text-primary-foreground/80 rounded-xl px-4 py-3 outline-none text-sm appearance-none cursor-pointer">
            <option value="">Tipo</option>
            <option>Apartamento</option>
            <option>Casa</option>
            <option>Cobertura</option>
          </select>
          <button className="bg-accent text-accent-foreground rounded-xl px-6 py-3 flex items-center justify-center gap-2 font-medium text-sm hover:opacity-90 transition-opacity">
            <Search className="w-4 h-4" />
            Buscar
          </button>
        </div>

        <div className="flex justify-center gap-8 mt-12 animate-fade-up" style={{ animationDelay: "0.5s" }}>
          {[
            ["500+", "Imóveis"],
            ["15+", "Anos"],
            ["98%", "Satisfação"],
          ].map(([num, label]) => (
            <div key={label} className="text-center">
              <p className="text-2xl md:text-3xl font-display font-bold text-primary-foreground">{num}</p>
              <p className="text-primary-foreground/50 text-xs uppercase tracking-wider">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
