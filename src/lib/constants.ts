import type { ProductShowcase, ServiceItem, SiteSettings, NotificationSettings } from '../types';

export const AUTHORIZED_ADMIN_EMAIL = 'godrikuop@gmail.com';

export const COMPANY_INFO = {
  name: 'RIKZEN TECHNOLOGY',
  shortName: 'RIKZEN',
  founder: 'Riku Kumar',
  email: 'godrikuop@gmail.com',
  locationShort: 'Bettiah, Bihar, India',
  locationFull: 'Barwat Sena, Bettiah, West Champaran, Bihar, India',
  tagline: 'Your Ideas. Our Technology.',
  vision:
    'To transform ideas into powerful digital products and help individuals, startups and businesses grow through technology.',
} as const;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  companyName: COMPANY_INFO.name,
  tagline: COMPANY_INFO.tagline,
  founderName: COMPANY_INFO.founder,
  businessEmail: COMPANY_INFO.email,
  locationLine1: 'Barwat Sena, Bettiah,',
  locationLine2: 'West Champaran, Bihar, India.',
  heroHeadline: 'Building Digital Experiences That Move Businesses Forward.',
  heroDescription:
    'RIKZEN TECHNOLOGY transforms ideas into modern websites, mobile applications and intelligent business software. We help businesses simplify operations and grow digitally.',
  heroBackgroundUrl: '',
  introHeading: 'Engineering practical, modern software built for real-world growth.',
  introBody:
    'Founded by Riku Kumar in Bettiah, Bihar, RIKZEN TECHNOLOGY is a technology, software development, and digital solutions company dedicated to turning ambitious concepts into reliable, user-friendly digital products.',
  visionStatement: COMPANY_INFO.vision,
  footerDescription:
    'A software development and digital solutions company helping individuals, startups, and businesses transform ideas into reliable websites, mobile apps, and custom business software.',
  socialLinks: {
    instagram: '',
    facebook: '',
    telegram: '',
    discord: '',
    whatsapp: '',
    email: COMPANY_INFO.email,
  },
};

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  whatsappEnabled: false,
  provider: 'disabled',
  templateName: 'rikzen_welcome',
  templateLanguage: 'en',
  defaultWebsiteUrl: '',
  welcomeMessagePreview: `🎉 Congratulations!
Welcome to RIKZEN TECHNOLOGY!

Hello {USER_NAME},
Your account has been successfully created.

Thank you for becoming a part of RIKZEN TECHNOLOGY.
We are excited to connect with you!

Website: {WEBSITE_URL}

Regards,
Team RIKZEN TECHNOLOGY ❤️`,
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'website-development',
    title: 'Website Development',
    description: 'Fast, responsive, SEO-ready business websites crafted with clean UI and modern web standards.',
    iconName: 'Globe',
    category: 'Web',
    order: 1,
  },
  {
    id: 'android-app-development',
    title: 'Android App Development',
    description: 'Smooth, reliable Android applications engineered for usability, performance, and Play Store readiness.',
    iconName: 'Smartphone',
    category: 'Mobile',
    order: 2,
  },
  {
    id: 'web-application-development',
    title: 'Web Application Development',
    description: 'Interactive dashboards, portals, and full-stack cloud web apps built to scale with your workflow.',
    iconName: 'AppWindow',
    category: 'Web',
    order: 3,
  },
  {
    id: 'ecommerce-development',
    title: 'E-commerce Development',
    description: 'Modern online stores with product catalogs, carts, secure checkout integration, and order tracking.',
    iconName: 'ShoppingBag',
    category: 'Commerce',
    order: 4,
  },
  {
    id: 'hotel-management-systems',
    title: 'Hotel Management Systems',
    description: 'Unified room availability, guest check-in, billing, and housekeeping workflows for hospitality teams.',
    iconName: 'Building2',
    category: 'Software',
    order: 5,
  },
  {
    id: 'school-coaching-management',
    title: 'School & Coaching Management Systems',
    description: 'Student records, attendance, fee tracking, timetables, and exam reporting tailored for institutes.',
    iconName: 'GraduationCap',
    category: 'Software',
    order: 6,
  },
  {
    id: 'business-management-software',
    title: 'Business Management Software',
    description: 'Centralized ERP-style tools for inventory, staff tasks, invoicing, and daily operational visibility.',
    iconName: 'Briefcase',
    category: 'Software',
    order: 7,
  },
  {
    id: 'booking-systems',
    title: 'Booking Systems',
    description: 'Real-time appointment, reservation, and scheduling systems with automated confirmations.',
    iconName: 'CalendarCheck',
    category: 'Software',
    order: 8,
  },
  {
    id: 'admin-panel-development',
    title: 'Admin Panel Development',
    description: 'Role-protected control panels to manage content, users, analytics, orders, and platform settings.',
    iconName: 'LayoutDashboard',
    category: 'Web',
    order: 9,
  },
  {
    id: 'database-integration',
    title: 'Database Integration',
    description: 'Clean schema design, secure APIs, migration, and reliable data synchronization across services.',
    iconName: 'Database',
    category: 'Cloud',
    order: 10,
  },
  {
    id: 'firebase-integration',
    title: 'Firebase Integration',
    description: 'Firebase Authentication, Cloud Firestore, Storage, Cloud Functions, Hosting, and hardened Security Rules.',
    iconName: 'Flame',
    category: 'Cloud',
    order: 11,
  },
  {
    id: 'ui-ux-design',
    title: 'UI/UX Design',
    description: 'Clean wireframes, interactive prototypes, design systems, and accessible interfaces users enjoy.',
    iconName: 'Palette',
    category: 'Design',
    order: 12,
  },
  {
    id: 'business-automation',
    title: 'Business Automation',
    description: 'Streamline repetitive manual tasks with connected workflows, alerts, and smart reporting.',
    iconName: 'Workflow',
    category: 'Automation',
    order: 13,
  },
  {
    id: 'custom-software-solutions',
    title: 'Custom Software Solutions',
    description: 'End-to-end tailored software architected around your exact business goals and processes.',
    iconName: 'Code2',
    category: 'Software',
    order: 14,
  },
];

export const DEFAULT_PRODUCTS: ProductShowcase[] = [
  {
    id: 'rikzen-gifts',
    name: 'RIKZEN GIFTS',
    tagline: 'Thoughtful gifting experience',
    description: 'A digital gifting showcase and curated store platform concept designed for smooth discovery and ordering.',
    category: 'Commerce Showcase',
    status: 'Development',
    accentColor: 'lavender',
    iconName: 'Gift',
    order: 1,
  },
  {
    id: 'rikzen-chat',
    name: 'RIKZEN CHAT',
    tagline: 'Fast, connected messaging',
    description: 'A real-time communication application concept focused on clean conversations, speed, and privacy-first UX.',
    category: 'Messaging Showcase',
    status: 'Development',
    accentColor: 'blue',
    iconName: 'MessageSquare',
    order: 2,
  },
  {
    id: 'rikzen-billbook',
    name: 'RIKZEN BILLBOOK',
    tagline: 'Smart billing & records',
    description: 'A lightweight invoicing, ledger, and business billing tool designed to simplify everyday accounting tasks.',
    category: 'Business Tool',
    status: 'Development',
    accentColor: 'mint',
    iconName: 'Receipt',
    order: 3,
  },
  {
    id: 'rikzen-safe',
    name: 'RIKZEN SAFE',
    tagline: 'Privacy & secure storage',
    description: 'A security-focused digital vault concept for organizing sensitive records with strict access control.',
    category: 'Security Showcase',
    status: 'Coming Soon',
    accentColor: 'navy',
    iconName: 'ShieldCheck',
    order: 4,
  },
  {
    id: 'rikzen-document',
    name: 'RIKZEN DOCUMENT',
    tagline: 'Clean document workflows',
    description: 'A structured document utility concept for creating, organizing, and sharing important files effortlessly.',
    category: 'Productivity',
    status: 'Coming Soon',
    accentColor: 'blue',
    iconName: 'FileText',
    order: 5,
  },
  {
    id: 'rikzen-live',
    name: 'RIKZEN LIVE',
    tagline: 'Real-time updates & engagement',
    description: 'A live interaction and real-time platform concept built to connect audiences and teams instantly.',
    category: 'Live Platform',
    status: 'Coming Soon',
    accentColor: 'lavender',
    iconName: 'Radio',
    order: 6,
  },
];

export const WHY_CHOOSE_ITEMS = [
  {
    title: 'Modern Technology',
    description: 'Built with current frameworks, clean architecture, and cloud-ready foundations that stay maintainable.',
    iconName: 'Cpu',
  },
  {
    title: 'Affordable Solutions',
    description: 'Transparent, practical scoping tailored for individuals, growing startups, and local businesses.',
    iconName: 'Wallet',
  },
  {
    title: 'Custom Development',
    description: 'Every product is shaped around your specific workflow rather than forced into a rigid template.',
    iconName: 'SlidersHorizontal',
  },
  {
    title: 'Responsive Design',
    description: 'Consistent, crisp experiences across mobile phones, tablets, laptops, and wide desktop screens.',
    iconName: 'MonitorSmartphone',
  },
  {
    title: 'Secure Architecture',
    description: 'Server-side authorization, strict security rules, sanitized inputs, and safe data practices by default.',
    iconName: 'Lock',
  },
  {
    title: 'Ongoing Support',
    description: 'Dependable guidance, updates, bug fixes, and iteration after your website or software goes live.',
    iconName: 'LifeBuoy',
  },
  {
    title: 'Customer-Focused Approach',
    description: 'Clear communication, honest timelines, and decisions guided by what truly helps your business.',
    iconName: 'HeartHandshake',
  },
] as const;

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Requirement Discussion',
    description: 'We listen to your goals, target audience, workflows, and constraints to map out the exact problem.',
  },
  {
    step: '02',
    title: 'Planning',
    description: 'We define features, architecture, milestones, technology stack, and realistic delivery timelines.',
  },
  {
    step: '03',
    title: 'UI/UX Design',
    description: 'We craft clean, intuitive wireframes and visual interfaces designed for clarity on every screen.',
  },
  {
    step: '04',
    title: 'Development',
    description: 'We engineer responsive frontends, reliable backends, databases, and integrations with clean code.',
  },
  {
    step: '05',
    title: 'Testing',
    description: 'We thoroughly check usability, responsiveness, security rules, edge cases, and loading performance.',
  },
  {
    step: '06',
    title: 'Deployment',
    description: 'We configure hosting, domain SSL, environment variables, and launch your product smoothly.',
  },
  {
    step: '07',
    title: 'Maintenance',
    description: 'We stay available for enhancements, security updates, performance tuning, and ongoing support.',
  },
] as const;

export const TECH_STACK_ROW_1 = [
  'React',
  'TypeScript',
  'Tailwind CSS',
  'Firebase Auth',
  'Cloud Firestore',
  'Firebase Storage',
  'Cloud Functions',
  'Vite',
  'Node.js',
];

export const TECH_STACK_ROW_2 = [
  'Android',
  'Kotlin',
  'REST APIs',
  'Security Rules',
  'UI/UX Systems',
  'Responsive Web',
  'Framer Motion',
  'Cloud Hosting',
  'Git & CI/CD',
];

export const PORTFOLIO_CATEGORIES = [
  'All',
  'Website',
  'Android App',
  'Web App',
  'E-commerce',
  'Management System',
  'UI/UX Design',
] as const;

export function buildWelcomeMessage(userName: string, websiteUrl?: string): string {
  const siteLine = websiteUrl && websiteUrl.trim().length > 0 ? websiteUrl.trim() : window.location.origin;
  return `🎉 Congratulations!
Welcome to RIKZEN TECHNOLOGY!

Hello ${userName.trim() || 'Friend'},
Your account has been successfully created.

Thank you for becoming a part of RIKZEN TECHNOLOGY.
We are excited to connect with you!

Website: ${siteLine}

Regards,
Team RIKZEN TECHNOLOGY ❤️`;
}
