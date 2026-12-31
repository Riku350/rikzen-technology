import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import {
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SERVICES,
  DEFAULT_PRODUCTS,
} from '../lib/constants';
import {
  fetchPublicSiteSettings,
  fetchServices,
  fetchProducts,
  fetchPublishedProjects,
  fetchPublishedTestimonials,
} from '../lib/firestore';
import type {
  SiteSettings,
  ServiceItem,
  ProductShowcase,
  PortfolioProject,
  TestimonialItem,
} from '../types';

interface SiteDataContextValue {
  settings: SiteSettings;
  services: ServiceItem[];
  products: ProductShowcase[];
  projects: PortfolioProject[];
  testimonials: TestimonialItem[];
  loading: boolean;
  reloadSiteData: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [products, setProducts] = useState<ProductShowcase[]>(DEFAULT_PRODUCTS);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [loading, setLoading] = useState(true);

  const reloadSiteData = useCallback(async () => {
    setLoading(true);
    try {
      const [s, svc, prod, proj, test] = await Promise.all([
        fetchPublicSiteSettings(),
        fetchServices(),
        fetchProducts(),
        fetchPublishedProjects(),
        fetchPublishedTestimonials(),
      ]);
      setSettings(s);
      setServices(svc);
      setProducts(prod);
      setProjects(proj);
      setTestimonials(test);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reloadSiteData();
  }, [reloadSiteData]);

  return (
    <SiteDataContext.Provider
      value={{ settings, services, products, projects, testimonials, loading, reloadSiteData }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData(): SiteDataContextValue {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used within SiteDataProvider');
  return ctx;
}
