import { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { GlobalNavigation } from "@/components/navigation/GlobalNavigation";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";

interface PublicLayoutProps {
  children: ReactNode;
}

export function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-20">
        <div className="container mx-auto px-4 pt-6">
          <Breadcrumbs />
        </div>
        {children}
      </main>
      <Footer />
      <GlobalNavigation />
    </div>
  );
}
