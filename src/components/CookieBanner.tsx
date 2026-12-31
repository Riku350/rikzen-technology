import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const accepted = localStorage.getItem('rikzen_privacy_notice');
    if (!accepted) {
      const timer = setTimeout(() => setVisible(true), 1800);
      return () => clearTimeout(timer);
    }
  }, []);

  const dismiss = (value: string) => {
    localStorage.setItem('rikzen_privacy_notice', value);
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ duration: 0.25 }}
          role="dialog"
          aria-label="Privacy notice"
          className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-40 glass-card rounded-2xl p-4 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#F1F7FF] dark:bg-[#398BFA]/15 flex items-center justify-center shrink-0 text-[#398BFA]">
              <Cookie className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display text-sm font-bold text-[#172B4D] dark:text-white">
                Privacy &amp; Essential Storage
              </p>
              <p className="text-xs text-[#5A6B85] dark:text-slate-300 mt-1 leading-relaxed">
                We use essential browser storage for authentication sessions and theme preferences. No invasive ad tracking. Read our{' '}
                <Link to="/privacy-policy" className="text-[#398BFA] hover:underline font-medium">
                  Privacy Policy
                </Link>
                .
              </p>
              <div className="flex items-center gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => dismiss('accepted')}
                  className="px-3.5 py-1.5 rounded-lg bg-[#398BFA] hover:bg-[#256EE0] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Got it
                </button>
                <button
                  type="button"
                  onClick={() => dismiss('dismissed')}
                  className="px-3 py-1.5 rounded-lg text-[#5A6B85] dark:text-slate-300 hover:bg-[#F1F7FF] dark:hover:bg-white/10 text-xs font-medium transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismiss('dismissed')}
              aria-label="Dismiss privacy notice"
              className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
