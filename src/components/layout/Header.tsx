import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Phone, Home, Building, Heart, User, LogIn, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCompanySettings, formatWhatsAppLink } from "@/hooks/useCompanySettings";
import { ClientAuthDialog } from "@/components/auth/ClientAuthDialog";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import logoMariel from "@/assets/logo-mariel.png";

const navItems = [
  { label: "Início", href: "/", icon: Home },
  { label: "Imóveis", href: "/imoveis", icon: Building },
  { label: "Favoritos", href: "/favoritos", icon: Heart },
  { label: "Contato", href: "/contato", icon: Phone },
];

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { data: settingsData } = useCompanySettings();
  const settings = settingsData?.settings || {};
  const { user, signOut, isAdmin, isCorretor } = useAuth();
  
  const whatsapp = settings.whatsapp || settings.phone || "67992040452";
  const creci = settings.creci || "";
  const whatsappLink = formatWhatsAppLink(whatsapp, "Olá! Gostaria de mais informações.");

  const handleSignOut = async () => {
    await signOut();
    toast({
      title: "Logout realizado",
      description: "Você saiu da sua conta.",
    });
    navigate("/");
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50">
        <div className="glass shadow-elegant">
          <div className="container mx-auto px-4">
            <div className="flex h-20 items-center justify-between">
              {/* Logo with CRECI */}
              <Link to="/" className="flex items-center gap-3">
                <img
                  src={logoMariel}
                  alt="Mariel López - Corretora de Imóveis"
                  className="h-12 w-12 object-contain"
                />
                <div className="hidden sm:block">
                  <div className="flex items-center gap-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Corretora</p>
                      <h1 className="text-xl font-display font-bold text-primary -mt-0.5">
                        Mariel López
                      </h1>
                    </div>
                    {creci && (
                      <div className="hidden md:block ml-2 px-3 py-1.5 rounded-lg bg-primary/5 border border-primary/10">
                        <p className="text-[11px] text-primary/70 font-semibold tracking-wide">
                          {creci}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </Link>

              {/* Desktop Navigation */}
              <nav className="hidden md:flex items-center gap-1">
                {navItems.map((item) => {
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      className={`relative px-4 py-2 text-sm font-medium transition-colors rounded-lg ${
                        isActive
                          ? "text-primary"
                          : "text-muted-foreground hover:text-primary"
                      }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="navbar-active"
                          className="absolute inset-0 bg-secondary/20 rounded-lg"
                          transition={{ type: "spring", stiffness: 350, damping: 30 }}
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              {/* CTA & User Menu */}
              <div className="flex items-center gap-3">
                {/* User Auth Button */}
                {user ? (
                  <div className="flex items-center gap-2">
                    {(isAdmin || isCorretor) && (
                      <Link to="/admin">
                        <Button variant="outline" size="sm" className="hidden sm:flex gap-2">
                          <User className="h-4 w-4" />
                          Admin
                        </Button>
                      </Link>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleSignOut}
                      className="hidden sm:flex gap-2 text-muted-foreground hover:text-foreground"
                    >
                      <LogOut className="h-4 w-4" />
                      Sair
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setAuthDialogOpen(true)}
                    className="hidden sm:flex gap-2"
                  >
                    <LogIn className="h-4 w-4" />
                    Entrar
                  </Button>
                )}
                
                <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                  <Button size="sm" className="gradient-gold text-primary font-semibold shadow-gold hover:opacity-90">
                    <Phone className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Fale Conosco</span>
                    <span className="sm:hidden">Contato</span>
                  </Button>
                </a>
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  onClick={() => setIsOpen(!isOpen)}
                >
                  {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden glass border-t border-border/50"
            >
              <nav className="container mx-auto px-4 py-4 flex flex-col gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        isActive
                          ? "bg-secondary/20 text-primary"
                          : "text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {item.label}
                    </Link>
                  );
                })}
                
                {/* Mobile Auth Actions */}
                {user ? (
                  <>
                    {(isAdmin || isCorretor) && (
                      <Link
                        to="/admin"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 rounded-lg text-muted-foreground hover:bg-muted"
                      >
                        <User className="h-5 w-5" />
                        Área Admin
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        handleSignOut();
                        setIsOpen(false);
                      }}
                      className="flex items-center gap-3 px-4 py-3 rounded-lg text-muted-foreground hover:bg-muted text-left"
                    >
                      <LogOut className="h-5 w-5" />
                      Sair
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      setAuthDialogOpen(true);
                      setIsOpen(false);
                    }}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-muted-foreground hover:bg-muted text-left"
                  >
                    <LogIn className="h-5 w-5" />
                    Entrar / Cadastrar
                  </button>
                )}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <ClientAuthDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} />
    </>
  );
}
