import { PageMeta } from '../components/PageMeta';
import { HeroSection } from '../components/home/HeroSection';
import { MarqueeRibbon } from '../components/home/MarqueeRibbon';
import { AboutSection } from '../components/home/AboutSection';
import { ServicesSection } from '../components/home/ServicesSection';
import { PortfolioSection } from '../components/home/PortfolioSection';
import { ProductsSection } from '../components/home/ProductsSection';
import { WhyChooseSection } from '../components/home/WhyChooseSection';
import { ProcessSection } from '../components/home/ProcessSection';
import { TechStackSection } from '../components/home/TechStackSection';
import { TestimonialsSection } from '../components/home/TestimonialsSection';
import { ContactSection } from '../components/home/ContactSection';

export function HomePage() {
  return (
    <>
      <PageMeta
        title="RIKZEN TECHNOLOGY — Your Ideas. Our Technology."
        description="RIKZEN TECHNOLOGY transforms ideas into modern websites, mobile applications and intelligent business software. Founded by Riku Kumar in Bettiah, Bihar, India."
      />
      <main>
        <HeroSection />
        <MarqueeRibbon />
        <AboutSection />
        <ServicesSection />
        <PortfolioSection />
        <ProductsSection />
        <WhyChooseSection />
        <ProcessSection />
        <TechStackSection />
        <TestimonialsSection />
        <ContactSection />
      </main>
    </>
  );
}
