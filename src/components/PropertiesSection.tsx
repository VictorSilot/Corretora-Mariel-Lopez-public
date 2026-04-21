import { MapPin, BedDouble, Bath, Maximize } from "lucide-react";
import prop1 from "@/assets/prop1.jpg";
import prop2 from "@/assets/prop2.jpg";
import prop3 from "@/assets/prop3.jpg";

const properties = [
  {
    image: prop1,
    title: "Apartamento Beira-Mar",
    location: "Copacabana, Rio de Janeiro",
    price: "R$ 2.850.000",
    beds: 3,
    baths: 2,
    area: "180m²",
    tag: "Destaque",
  },
  {
    image: prop2,
    title: "Cobertura com Piscina",
    location: "Balneário Camboriú, SC",
    price: "R$ 4.200.000",
    beds: 4,
    baths: 3,
    area: "320m²",
    tag: "Exclusivo",
  },
  {
    image: prop3,
    title: "Casa Tropical Moderna",
    location: "Florianópolis, SC",
    price: "R$ 3.100.000",
    beds: 5,
    baths: 4,
    area: "450m²",
    tag: "Novo",
  },
];

const PropertiesSection = () => {
  return (
    <section id="imóveis" className="py-24 px-6">
      <div className="container mx-auto">
        <div className="text-center mb-16">
          <p className="text-accent text-sm font-medium tracking-widest uppercase mb-3">Portfólio</p>
          <h2 className="text-3xl md:text-5xl font-display font-bold text-foreground">
            Imóveis <span className="text-gradient">Selecionados</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {properties.map((p, i) => (
            <div
              key={i}
              className="glass-card group rounded-2xl overflow-hidden cursor-pointer"
            >
              <div className="relative overflow-hidden">
                <img
                  src={p.image}
                  alt={p.title}
                  className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-700"
                  loading="lazy"
                  width={800}
                  height={600}
                />
                <div className="absolute top-4 left-4 bg-accent/90 backdrop-blur-sm text-accent-foreground text-xs font-semibold px-3 py-1 rounded-full">
                  {p.tag}
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>
              <div className="p-6">
                <p className="text-xl font-display font-semibold text-foreground mb-1">{p.title}</p>
                <p className="flex items-center gap-1 text-muted-foreground text-sm mb-4">
                  <MapPin className="w-3.5 h-3.5" />
                  {p.location}
                </p>
                <div className="flex items-center gap-4 text-muted-foreground text-xs mb-4">
                  <span className="flex items-center gap-1"><BedDouble className="w-3.5 h-3.5" /> {p.beds}</span>
                  <span className="flex items-center gap-1"><Bath className="w-3.5 h-3.5" /> {p.baths}</span>
                  <span className="flex items-center gap-1"><Maximize className="w-3.5 h-3.5" /> {p.area}</span>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-border/50">
                  <p className="text-lg font-bold text-primary">{p.price}</p>
                  <span className="text-xs text-accent font-medium hover:underline">Ver detalhes →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PropertiesSection;
