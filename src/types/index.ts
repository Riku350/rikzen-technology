import type { Timestamp } from 'firebase/firestore';

export type FirestoreDate = Timestamp | Date | string | null;

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  whatsappNumber?: string;
  whatsappConsent: boolean;
  acceptedTerms: boolean;
  role: 'user' | 'admin';
  disabled: boolean;
  emailVerified: boolean;
  welcomeNotificationStatus?: 'pending' | 'sent' | 'skipped' | 'failed';
  createdAt?: FirestoreDate;
  updatedAt?: FirestoreDate;
}

export interface PortfolioProject {
  id: string;
  title: string;
  description: string;
  category: string;
  technologies: string[];
  imageUrls: string[];
  videoUrl?: string;
  liveUrl?: string;
  repoUrl?: string;
  featured: boolean;
  published: boolean;
  createdAt?: FirestoreDate;
  updatedAt?: FirestoreDate;
}

export type ProductStatus = 'Live' | 'Development' | 'Coming Soon';

export interface ProductShowcase {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  status: ProductStatus;
  accentColor: 'blue' | 'lavender' | 'mint' | 'navy';
  iconName: string;
  liveUrl?: string;
  order: number;
  updatedAt?: FirestoreDate;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
  category?: string;
  order: number;
  updatedAt?: FirestoreDate;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  authorRole: string;
  company?: string;
  quote: string;
  rating: number;
  published: boolean;
  createdAt?: FirestoreDate;
  updatedAt?: FirestoreDate;
}

export type EnquiryStatus = 'pending' | 'contacted' | 'completed';

export interface EnquiryItem {
  id: string;
  name: string;
  email: string;
  company?: string;
  whatsappNumber?: string;
  service: string;
  type: 'contact' | 'project';
  message: string;
  status: EnquiryStatus;
  userId: string | null;
  adminNotes?: string;
  createdAt?: FirestoreDate;
  updatedAt?: FirestoreDate;
}

export interface NotificationLog {
  id: string;
  userId: string;
  userName: string;
  channel: 'whatsapp_cloud_api' | 'whatsapp_link_manual';
  recipientMasked: string;
  status: 'sent' | 'skipped' | 'failed';
  reason?: string;
  messageId?: string;
  createdAt?: FirestoreDate;
}

export interface SocialLinks {
  instagram: string;
  facebook: string;
  telegram: string;
  discord: string;
  whatsapp: string;
  email: string;
}

export interface SiteSettings {
  companyName: string;
  tagline: string;
  founderName: string;
  businessEmail: string;
  locationLine1: string;
  locationLine2: string;
  heroHeadline: string;
  heroDescription: string;
  heroBackgroundUrl: string;
  introHeading: string;
  introBody: string;
  visionStatement: string;
  footerDescription: string;
  socialLinks: SocialLinks;
  updatedAt?: FirestoreDate;
}

export interface NotificationSettings {
  whatsappEnabled: boolean;
  provider: 'meta_cloud_api' | 'disabled';
  templateName: string;
  templateLanguage: string;
  defaultWebsiteUrl: string;
  welcomeMessagePreview: string;
  updatedAt?: FirestoreDate;
}

export interface ActivityLog {
  id: string;
  actorUid?: string;
  actorEmail?: string;
  action: string;
  entityType?: string;
  entityId?: string | null;
  summary?: string;
  target?: string;
  createdAt?: FirestoreDate;
}
