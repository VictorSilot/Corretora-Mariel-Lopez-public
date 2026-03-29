import { PublicLayout } from "@/components/layout/PublicLayout";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedProperties } from "@/components/home/FeaturedProperties";
import { AboutSection } from "@/components/home/AboutSection";
import { CTASection } from "@/components/home/CTASection";
import { ServicesSection } from "@/components/home/ServicesSection";

const Index = () => {
  return (
    <PublicLayout>
      <HeroSection />
      <FeaturedProperties />
      <ServicesSection />
      <AboutSection />
      <CTASection />
    </PublicLayout>
  );
};

export default Index;
