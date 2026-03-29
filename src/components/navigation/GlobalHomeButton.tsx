import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, LayoutDashboard } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function GlobalHomeButton() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");
  
  // Don't show on home page or dashboard
  const isHomePage = location.pathname === "/";
  const isDashboard = location.pathname === "/admin";
  
  if (isHomePage || isDashboard) return null;

  const targetPath = isAdmin ? "/admin" : "/";
  const tooltipText = isAdmin ? "Voltar ao Dashboard" : "Voltar ao Início";
  const Icon = isAdmin ? LayoutDashboard : Home;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="fixed bottom-6 left-6 z-50"
        >
          <Link
            to={targetPath}
            className="group flex items-center justify-center w-12 h-12 rounded-full glass shadow-elegant transition-all duration-300 hover:scale-110 hover:shadow-gold focus:outline-none focus:ring-2 focus:ring-gold-500 focus:ring-offset-2 focus:ring-offset-background"
            aria-label={tooltipText}
          >
            <Icon className="w-5 h-5 text-gold-500 group-hover:text-gold-400 transition-colors" />
          </Link>
        </motion.div>
      </TooltipTrigger>
      <TooltipContent side="right" className="bg-navy-800 text-white border-navy-700">
        {tooltipText}
      </TooltipContent>
    </Tooltip>
  );
}
