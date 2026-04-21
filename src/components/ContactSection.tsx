import { Mail, Phone, MapPin } from "lucide-react";

const ContactSection = () => (
  <section id="contato" className="py-24 px-6">
    <div className="container mx-auto max-w-4xl">
      <div className="text-center mb-16">
        <p className="text-accent text-sm font-medium tracking-widest uppercase mb-3">Contato</p>
        <h2 className="text-3xl md:text-5xl font-display font-bold text-foreground">
          Fale <span className="text-gradient">Conosco</span>
        </h2>
      </div>

      <div className="glass-card rounded-3xl p-8 md:p-12">
        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <h3 className="font-display text-xl font-semibold text-foreground mb-6">Entre em contato</h3>
            <div className="space-y-5">
              {[
                { icon: Phone, text: "(11) 99999-9999" },
                { icon: Mail, text: "contato@blueimoveis.com.br" },
                { icon: MapPin, text: "Av. Paulista, 1000 – São Paulo, SP" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-muted-foreground text-sm">{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            <input
              type="text"
              placeholder="Seu nome"
              className="w-full bg-secondary/60 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 transition-all"
            />
            <input
              type="email"
              placeholder="Seu e-mail"
              className="w-full bg-secondary/60 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 transition-all"
            />
            <textarea
              rows={4}
              placeholder="Sua mensagem"
              className="w-full bg-secondary/60 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 transition-all resize-none"
            />
            <button className="w-full bg-primary text-primary-foreground rounded-xl py-3 font-medium text-sm hover:opacity-90 transition-opacity">
              Enviar mensagem
            </button>
          </form>
        </div>
      </div>
    </div>
  </section>
);

export default ContactSection;
