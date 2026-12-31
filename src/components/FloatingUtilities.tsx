import { useEffect, useState } from 'react';
import { ArrowUp, MessageCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSiteData } from '../context/SiteDataContext';
import { buildWaMeUrl, normalizeWhatsAppDigits } from '../lib/validation';

export function FloatingUtilities() {
  const { settings } = useSiteData();
  const [showTop, setShowTop] = useState(false);

  const waDigits = normalizeWhatsAppDigits(settings.socialLinks.whatsapp);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="fixed bottom-5 right-5 z-30 flex flex-col items-end gap-2.5">
      <AnimatePresence>
        {showTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="w-11 h-11 rounded-2xl bg-[#172B4D] dark:bg-white/15 hover:bg-[#398BFA] text-white shadow-lg flex items-center justify-center transition-colors backdrop-blur-md border border-white/15 cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>

      {waDigits && (
        <a
          href={buildWaMeUrl(waDigits, 'Hello RIKZEN TECHNOLOGY! I would like to connect regarding a project.')}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          title="Chat on WhatsApp"
          className="w-12 h-12 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5a] text-white shadow-lg shadow-[#25D366]/30 flex items-center justify-center transition-transform hover:scale-105"
        >
          <MessageCircle className="w-5 h-5" />
        </a>
      )}
    </div>
  );
}
