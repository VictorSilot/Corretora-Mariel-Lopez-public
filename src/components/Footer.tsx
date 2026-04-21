const Footer = () => (
  <footer className="border-t border-border/50 py-8 px-6">
    <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
      <p className="font-display font-bold text-primary text-lg">
        Blue<span className="text-accent"> Imóveis</span>
      </p>
      <p className="text-muted-foreground text-xs">
        © {new Date().getFullYear()} Blue Imóveis. Todos os direitos reservados.
      </p>
    </div>
  </footer>
);

export default Footer;
