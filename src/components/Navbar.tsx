import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
import { Menu, X, Moon, Sun, LayoutDashboard, ShieldCheck, ArrowUpRight, LogOut } from 'lucide-react';
import { RikzenLogo } from './RikzenLogo';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { COMPANY_INFO } from '../lib/constants';

const NAV_LINKS = [
  { label: 'Home', section: 'home' },
  { label: 'About', section: 'about' },
  { label: 'Services', section: 'services' },
  { label: 'Portfolio', section: 'portfolio' },
  { label: 'Products', section: 'products' },
  { label: 'Reviews', section: 'testimonials' },
  { label: 'Contact', section: 'contact' },
];

export function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Track active section smoothly while scrolling homepage
  useEffect(() => {
    if (location.pathname !== '/') return;
    const observers: IntersectionObserver[] = [];
    NAV_LINKS.forEach(({ section }) => {
      const el = document.getElementById(section);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(section);
        },
        { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, [location.pathname]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const handleNavClick = (section: string) => {
    setMenuOpen(false);
    setActiveSection(section);
    if (location.pathname !== '/') {
      navigate(`/#${section}`);
      return;
    }
    const el = document.getElementById(section);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* Top Scroll Progress Bar */}
      <motion.div
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="fixed top-0 left-0 right-0 h-[3px] z-[60] bg-gradient-to-r from-[#398BFA] via-[#A78BFA] to-[#A7E8D0]"
        aria-hidden="true"
      />

      <header className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
        <div
          className={`pointer-events-auto mx-auto max-w-7xl rounded-full transition-all duration-300 px-3.5 sm:px-5 h-[62px] flex items-center justify-between ${
            scrolled
              ? 'glass-nav'
              : 'bg-white/70 dark:bg-[#091326]/65 backdrop-blur-xl border border-[#172B4D]/8 dark:border-white/10 shadow-sm'
          }`}
        >
          <Link
            to="/"
            onClick={() => handleNavClick('home')}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#398BFA] rounded-full pl-1"
            aria-label="RIKZEN TECHNOLOGY Home"
          >
            <RikzenLogo />
          </Link>

          {/* Desktop Floating Pill Dock */}
          <nav
            className="hidden xl:flex items-center gap-0.5 p-1 rounded-full bg-[#F1F7FF]/80 dark:bg-white/[0.05] border border-[#172B4D]/6 dark:border-white/8"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map((item) => {
              const isActive = location.pathname === '/' && activeSection === item.section;
              return (
                <button
                  key={item.section}
                  type="button"
                  onClick={() => handleNavClick(item.section)}
                  className={`relative px-3.5 py-1.5 text-[13px] font-semibold rounded-full transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#172B4D] dark:text-white'
                      : 'text-[#5A6B85] dark:text-slate-300 hover:text-[#172B4D] dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="rikzenNavPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-white dark:bg-[#398BFA]/28 shadow-sm border border-[#172B4D]/6 dark:border-[#398BFA]/40"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 pr-0.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#263449] dark:text-slate-200 hover:bg-[#F1F7FF] dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-[17px] h-[17px]" /> : <Moon className="w-[17px] h-[17px]" />}
            </button>

            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-[#172B4D] text-white hover:bg-[#0F1E38] transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#A7E8D0]" />
                    Admin
                  </Link>
                )}
                <Link
                  to="/dashboard"
                  className="btn-premium inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  Dashboard
                </Link>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-full text-[13px] font-semibold text-[#172B4D] dark:text-slate-100 hover:bg-[#F1F7FF] dark:hover:bg-white/10 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="btn-premium inline-flex items-center gap-1 px-4 py-2 rounded-full text-[13px] font-semibold text-white"
                >
                  Get Started
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className="xl:hidden w-9 h-9 inline-flex items-center justify-center rounded-full border border-[#172B4D]/12 dark:border-white/15 text-[#172B4D] dark:text-white hover:bg-[#F1F7FF] dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Responsive Overlay Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[70] bg-[#091326]/98 backdrop-blur-2xl text-white overflow-y-auto"
          >
            <div className="max-w-6xl mx-auto px-6 py-6 min-h-full flex flex-col">
              <div className="flex items-center justify-between pb-6 border-b border-white/10">
                <RikzenLogo inverted />
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 text-sm font-medium hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Close <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-10 flex-1 items-center">
                <nav className="lg:col-span-7 flex flex-col divide-y divide-white/10" aria-label="Mobile navigation">
                  {NAV_LINKS.map((item, idx) => (
                    <motion.button
                      key={item.section}
                      type="button"
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.04 }}
                      onClick={() => handleNavClick(item.section)}
                      className="group py-4 flex items-center justify-between text-left cursor-pointer"
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="font-mono text-xs text-[#A7E8D0]/80">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="font-display text-2xl sm:text-3xl font-bold text-white group-hover:text-[#70B0FF] transition-colors">
                          {item.label}
                        </span>
                      </span>
                      <ArrowUpRight className="w-5 h-5 text-white/40 group-hover:text-[#A7E8D0] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                    </motion.button>
                  ))}
                </nav>

                <div className="lg:col-span-5 space-y-5">
                  <div className="p-6 rounded-3xl bg-white/[0.05] border border-white/10 space-y-4">
                    <p className="font-mono text-xs uppercase tracking-widest text-[#A7E8D0]">
                      Account Access
                    </p>
                    {user ? (
                      <div className="flex flex-col gap-3">
                        <Link
                          to="/dashboard"
                          onClick={() => setMenuOpen(false)}
                          className="btn-premium inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-semibold text-sm text-white"
                        >
                          <LayoutDashboard className="w-4 h-4" />
                          Go to Dashboard
                        </Link>
                        {isAdmin && (
                          <Link
                            to="/admin"
                            onClick={() => setMenuOpen(false)}
                            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white text-[#172B4D] hover:bg-[#F1F7FF] font-semibold text-sm transition-colors"
                          >
                            <ShieldCheck className="w-4 h-4 text-[#398BFA]" />
                            Admin Panel
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            await logout();
                            setMenuOpen(false);
                          }}
                          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border border-white/20 hover:bg-white/10 font-medium text-sm transition-colors cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          Logout
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row gap-3">
                        <Link
                          to="/login"
                          onClick={() => setMenuOpen(false)}
                          className="flex-1 inline-flex items-center justify-center px-5 py-3 rounded-2xl border border-white/25 hover:bg-white/10 font-semibold text-sm transition-colors"
                        >
                          Login
                        </Link>
                        <Link
                          to="/signup"
                          onClick={() => setMenuOpen(false)}
                          className="btn-premium flex-1 inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-2xl font-semibold text-sm text-white"
                        >
                          Get Started
                          <ArrowUpRight className="w-4 h-4" />
                        </Link>
                      </div>
                    )}
                  </div>

                  <div className="p-6 rounded-3xl bg-white/[0.04] border border-white/10 space-y-2 text-sm text-slate-300">
                    <p className="font-semibold text-white">{COMPANY_INFO.name}</p>
                    <p>Founder: {COMPANY_INFO.founder}</p>
                    <p>{COMPANY_INFO.locationFull}</p>
                    <a
                      href={`mailto:${COMPANY_INFO.email}`}
                      className="inline-block text-[#70B0FF] hover:underline pt-1"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
