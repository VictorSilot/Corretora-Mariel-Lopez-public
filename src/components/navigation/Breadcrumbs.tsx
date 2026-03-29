import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Home, LayoutDashboard } from "lucide-react";
import { motion } from "framer-motion";

interface BreadcrumbItem {
  label: string;
  path: string;
}

const routeLabels: Record<string, string> = {
  // Public routes
  "": "Início",
  "imoveis": "Imóveis",
  "favoritos": "Favoritos",
  "contato": "Contato",
  // Admin routes
  "admin": "Dashboard",
  "leads": "Leads",
  "tarefas": "Tarefas",
  "configuracoes": "Configurações",
  "login": "Login",
};

export function Breadcrumbs() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");
  
  // Don't show breadcrumbs on home page or dashboard
  if (location.pathname === "/" || location.pathname === "/admin") {
    return null;
  }

  const pathSegments = location.pathname.split("/").filter(Boolean);
  
  const breadcrumbs: BreadcrumbItem[] = [];
  
  if (isAdmin) {
    breadcrumbs.push({ label: "Dashboard", path: "/admin" });
    
    // Add remaining segments
    let currentPath = "/admin";
    for (let i = 1; i < pathSegments.length; i++) {
      const segment = pathSegments[i];
      currentPath += `/${segment}`;
      
      // Check if it's a UUID (property/lead detail page)
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(segment);
      
      if (isUuid) {
        breadcrumbs.push({ label: "Detalhes", path: currentPath });
      } else {
        breadcrumbs.push({ 
          label: routeLabels[segment] || segment.charAt(0).toUpperCase() + segment.slice(1), 
          path: currentPath 
        });
      }
    }
  } else {
    breadcrumbs.push({ label: "Início", path: "/" });
    
    let currentPath = "";
    for (const segment of pathSegments) {
      currentPath += `/${segment}`;
      
      // Check if it's a UUID (property detail page)
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(segment);
      
      if (isUuid) {
        breadcrumbs.push({ label: "Detalhes do Imóvel", path: currentPath });
      } else {
        breadcrumbs.push({ 
          label: routeLabels[segment] || segment.charAt(0).toUpperCase() + segment.slice(1), 
          path: currentPath 
        });
      }
    }
  }

  const HomeIcon = isAdmin ? LayoutDashboard : Home;

  return (
    <motion.nav
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-2 text-sm mb-6"
      aria-label="Breadcrumb"
    >
      <ol className="flex items-center gap-1.5 flex-wrap">
        {breadcrumbs.map((crumb, index) => {
          const isLast = index === breadcrumbs.length - 1;
          const isFirst = index === 0;
          
          return (
            <li key={crumb.path} className="flex items-center gap-1.5">
              {index > 0 && (
                <ChevronRight className="w-4 h-4 text-muted-foreground/50" />
              )}
              
              {isLast ? (
                <span className="font-medium text-foreground flex items-center gap-1.5">
                  {isFirst && <HomeIcon className="w-4 h-4" />}
                  {crumb.label}
                </span>
              ) : (
                <Link
                  to={crumb.path}
                  className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5"
                >
                  {isFirst && <HomeIcon className="w-4 h-4" />}
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </motion.nav>
  );
}
