import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Instagram, Facebook, Send, Hash } from 'lucide-react';
import { RikzenLogo } from './RikzenLogo';
import { useSiteData } from '../context/SiteDataContext';
import { sanitizeHttpUrl, buildWaMeUrl, normalizeWhatsAppDigits } from '../lib/validation';

export function Footer() {
  const { settings } = useSiteData();
  const year = new Date().getFullYear();

  const socialItems = [
    {
      label: 'Instagram',
      href: sanitizeHttpUrl(settings.socialLinks.instagram),
      icon: Instagram,
    },
    {
      label: 'Facebook',
      href: sanitizeHttpUrl(settings.socialLinks.facebook),
      icon: Facebook,
    },
    {
      label: 'Telegram',
      href: sanitizeHttpUrl(settings.socialLinks.telegram),
      icon: Send,
    },
    {
      label: 'Discord',
      href: sanitizeHttpUrl(settings.socialLinks.discord),
      icon: Hash,
    },
    {
      label: 'WhatsApp',
      href: normalizeWhatsAppDigits(settings.socialLinks.whatsapp)
        ? buildWaMeUrl(
            settings.socialLinks.whatsapp,
            'Hello RIKZEN TECHNOLOGY! I would like to discuss a project.'
          )
        : '',
      icon: MessageCircle,
    },
    {
      label: 'Email',
      href: settings.socialLinks.email ? `mailto:${settings.socialLinks.email}` : '',
      icon: Mail,
    },
  ].filter((item) => Boolean(item.href));

  return (
    <footer className="relative bg-[#0F1E38] text-slate-300 overflow-hidden pt-16 pb-24 sm:pb-20">
      {/* Soft glow accents */}
      <div
        className="pointer-events-none absolute -top-32 left-1/4 w-96 h-96 rounded-full bg-[#398BFA]/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 right-1/4 w-80 h-80 rounded-full bg-[#A78BFA]/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-5">
            <RikzenLogo inverted />
            <p className="text-sm leading-relaxed text-slate-300/90 max-w-sm">
              {settings.footerDescription}
            </p>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#A7E8D0]">
              &ldquo;{settings.tagline}&rdquo;
            </p>

            {socialItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                {socialItems.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith('mailto:') ? undefined : '_blank'}
                    rel={href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                    aria-label={label}
                    title={label}
                    className="w-10 h-10 rounded-xl bg-white/8 hover:bg-[#398BFA] border border-white/10 flex items-center justify-center text-white transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Home', to: '/#home' },
                { label: 'About', to: '/#about' },
                { label: 'Services', to: '/#services' },
                { label: 'Portfolio', to: '/#portfolio' },
                { label: 'Our Products', to: '/#products' },
                { label: 'Testimonials', to: '/#testimonials' },
                { label: 'Contact', to: '/#contact' },
              ].map((link) => (
                <li key={link.label}>
                  <a
                    href={link.to}
                    className="hover:text-[#64A5FC] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider">
              Services
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                'Website Development',
                'Android App Development',
                'Web Application Development',
                'E-commerce Development',
                'Hotel & School Systems',
                'Firebase & Database Integration',
                'UI/UX Design & Automation',
              ].map((svc) => (
                <li key={svc}>
                  <a href="/#services" className="hover:text-[#64A5FC] transition-colors">
                    {svc}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider">
              Contact
            </h3>
            <div className="space-y-3 text-sm">
              <p className="text-white font-semibold">{settings.companyName}</p>
              <p className="text-slate-300/90">Founder: {settings.founderName}</p>
              <a
                href={`mailto:${settings.businessEmail}`}
                className="flex items-start gap-2.5 hover:text-[#64A5FC] transition-colors"
              >
                <Mail className="w-4 h-4 mt-0.5 shrink-0 text-[#64A5FC]" />
                <span className="break-all">{settings.businessEmail}</span>
              </a>
              <p className="flex items-start gap-2.5 text-slate-300/90">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#A7E8D0]" />
                <span>
                  {settings.locationLine1}
                  <br />
                  {settings.locationLine2}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Subtle Oversized Editorial Watermark */}
        <div
          className="select-none pointer-events-none py-6 sm:py-8 overflow-hidden text-center"
          aria-hidden="true"
        >
          <p className="font-display font-extrabold tracking-tighter text-white/[0.045] leading-none text-[clamp(1.65rem,7.8vw,7.5rem)] whitespace-nowrap">
            RIKZEN TECHNOLOGY
          </p>
        </div>

        {/* Bottom Legal Bar */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 sm:pr-16">
          <p>
            © {year} {settings.companyName}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-white transition-colors">
              Terms &amp; Conditions
            </Link>
            <Link to="/login" className="hover:text-white transition-colors">
              Client Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
