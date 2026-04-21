import { Link } from "react-router-dom";
import { Building, Phone, Mail, MapPin, Instagram, Facebook, Linkedin, ExternalLink } from "lucide-react";
import { useCompanySettings, formatPhoneDisplay, formatWhatsAppLink } from "@/hooks/useCompanySettings";

// TikTok icon component
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
  </svg>
);

export function Footer() {
  const { data: settingsData } = useCompanySettings();
  const settings = settingsData?.settings || {};

  const phone = settings.phone || "67992040452";
  const email = settings.email || "mariellopez@creci.org.br";
  const address = settings.address || "Campo Grande, MS";
  const businessHours = settings.business_hours || "Seg-Sex: 8h-18h | Sáb: 8h-12h";
  const companyName = settings.company_name || "Corretora Mariel López";
  
  // Social links from settings
  const instagram = settings.instagram || "";
  const facebook = settings.facebook || "";
  const linkedin = settings.linkedin || "";
  const tiktok = settings.tiktok || "";

  // Support info
  const supportPhone = "67992032925";
  const supportEmail = "contato@vscodex.com.br";
  const supportCompany = "VSCODEX";
  const supportWebsite = "https://vscodex.com.br";

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="h-10 w-10 rounded-lg gradient-gold shadow-gold" />
                <Building className="absolute inset-0 m-auto h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-primary-foreground/60">Corretora</p>
                <h3 className="text-xl font-display font-bold">Mariel López</h3>
              </div>
            </div>
            <p className="text-sm text-primary-foreground/80 leading-relaxed">
              Transformando sonhos em endereços desde 2010. 
              Especialista em imóveis de alto padrão.
            </p>
            <div className="flex gap-3">
              {instagram && (
                <a 
                  href={instagram} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="h-10 w-10 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  <Instagram className="h-5 w-5" />
                </a>
              )}
              {facebook && (
                <a 
                  href={facebook} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="h-10 w-10 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  <Facebook className="h-5 w-5" />
                </a>
              )}
              {linkedin && (
                <a 
                  href={linkedin} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="h-10 w-10 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  <Linkedin className="h-5 w-5" />
                </a>
              )}
              {tiktok && (
                <a 
                  href={tiktok} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="h-10 w-10 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  <TikTokIcon className="h-5 w-5" />
                </a>
              )}
              {!instagram && !facebook && !linkedin && !tiktok && (
                <>
                  <a href="#" className="h-10 w-10 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                    <Instagram className="h-5 w-5" />
                  </a>
                  <a href="#" className="h-10 w-10 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                    <Facebook className="h-5 w-5" />
                  </a>
                  <a href="#" className="h-10 w-10 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                    <Linkedin className="h-5 w-5" />
                  </a>
                </>
              )}
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-4">Links Rápidos</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/imoveis" className="text-sm text-primary-foreground/80 hover:text-secondary transition-colors">
                  Ver Imóveis
                </Link>
              </li>
              <li>
                <Link to="/imoveis?type=casa" className="text-sm text-primary-foreground/80 hover:text-secondary transition-colors">
                  Casas
                </Link>
              </li>
              <li>
                <Link to="/imoveis?type=apartamento" className="text-sm text-primary-foreground/80 hover:text-secondary transition-colors">
                  Apartamentos
                </Link>
              </li>
              <li>
                <Link to="/imoveis?type=comercial" className="text-sm text-primary-foreground/80 hover:text-secondary transition-colors">
                  Comerciais
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact - Dynamic */}
          <div>
            <h4 className="font-semibold mb-4">Contato</h4>
            <ul className="space-y-3">
              <li>
                <a 
                  href={`tel:+55${phone.replace(/\D/g, "")}`}
                  className="flex items-center gap-3 text-sm text-primary-foreground/80 hover:text-secondary transition-colors"
                >
                  <Phone className="h-4 w-4 text-secondary" />
                  {formatPhoneDisplay(phone)}
                </a>
              </li>
              <li>
                <a 
                  href={`mailto:${email}`}
                  className="flex items-center gap-3 text-sm text-primary-foreground/80 hover:text-secondary transition-colors"
                >
                  <Mail className="h-4 w-4 text-secondary" />
                  {email}
                </a>
              </li>
              <li>
                <a 
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 text-sm text-primary-foreground/80 hover:text-secondary transition-colors"
                >
                  <MapPin className="h-4 w-4 text-secondary mt-0.5" />
                  <span>{address}</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Hours - Dynamic */}
          <div>
            <h4 className="font-semibold mb-4">Horário de Atendimento</h4>
            <p className="text-sm text-primary-foreground/80">
              {businessHours}
            </p>
          </div>
        </div>

        {/* Main footer divider */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-primary-foreground/60">
            © {new Date().getFullYear()} {companyName}. Todos os direitos reservados.
          </p>
          <div className="flex gap-6">
            <Link to="/privacidade" className="text-sm text-primary-foreground/60 hover:text-secondary transition-colors">
              Privacidade
            </Link>
            <Link to="/termos" className="text-sm text-primary-foreground/60 hover:text-secondary transition-colors">
              Termos de Uso
            </Link>
          </div>
        </div>

        {/* Support Section */}
        <div className="mt-8 pt-8 border-t border-white/5">
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 text-xs text-primary-foreground/40">
            <span>Suporte Técnico</span>
            <span className="hidden md:inline">•</span>
            <a 
              href={`tel:+55${supportPhone}`}
              className="hover:text-secondary transition-colors"
            >
              ({supportPhone.slice(0, 2)}) {supportPhone.slice(2, 7)}-{supportPhone.slice(7)}
            </a>
            <span className="hidden md:inline">•</span>
            <a 
              href={`mailto:${supportEmail}`}
              className="hover:text-secondary transition-colors"
            >
              {supportEmail}
            </a>
            <span className="hidden md:inline">•</span>
            <a
              href={supportWebsite}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-secondary transition-colors"
            >
              vscodex.com.br
            </a>
            <span className="hidden md:inline">•</span>
            <span>© 2026 {supportCompany} – Todos os direitos reservados</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
