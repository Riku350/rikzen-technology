import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  type QueryConstraint,
} from 'firebase/firestore';
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { httpsCallable } from 'firebase/functions';
import { auth, db, storage, functionsClient, isFirebaseConfigured } from './firebase';
import {
  DEFAULT_SITE_SETTINGS,
  DEFAULT_NOTIFICATION_SETTINGS,
  DEFAULT_SERVICES,
  DEFAULT_PRODUCTS,
} from './constants';
import { sanitizePlainText, sanitizeHttpUrl, validateMediaFile } from './validation';
import type {
  ActivityLog,
  EnquiryItem,
  EnquiryStatus,
  NotificationLog,
  NotificationSettings,
  PortfolioProject,
  ProductShowcase,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
  UserProfile,
} from '../types';

function assertDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured yet. Please add your credentials in .env.');
  }
  return db;
}

function assertStorage() {
  if (!isFirebaseConfigured || !storage) {
    throw new Error('Firebase Storage is not configured yet. Please add your credentials in .env.');
  }
  return storage;
}

// ============================================================
// PUBLIC READS (graceful fallback when Firebase is unconfigured or empty)
// ============================================================

export async function fetchPublicSiteSettings(): Promise<SiteSettings> {
  if (!isFirebaseConfigured || !db) return DEFAULT_SITE_SETTINGS;
  try {
    const snap = await getDoc(doc(db, 'settings', 'site'));
    if (!snap.exists()) return DEFAULT_SITE_SETTINGS;
    const data = snap.data() as Partial<SiteSettings>;
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...data,
      socialLinks: {
        ...DEFAULT_SITE_SETTINGS.socialLinks,
        ...(data.socialLinks || {}),
      },
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function fetchServices(): Promise<ServiceItem[]> {
  if (!isFirebaseConfigured || !db) return DEFAULT_SERVICES;
  try {
    const q = query(collection(db, 'services'), orderBy('order', 'asc'));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_SERVICES;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }));
  } catch {
    return DEFAULT_SERVICES;
  }
}

export async function fetchProducts(): Promise<ProductShowcase[]> {
  if (!isFirebaseConfigured || !db) return DEFAULT_PRODUCTS;
  try {
    const q = query(collection(db, 'products'), orderBy('order', 'asc'));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_PRODUCTS;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProductShowcase, 'id'>) }));
  } catch {
    return DEFAULT_PRODUCTS;
  }
}

export async function fetchPublishedProjects(): Promise<PortfolioProject[]> {
  if (!isFirebaseConfigured || !db) return [];
  try {
    const q = query(
      collection(db, 'projects'),
      where('published', '==', true),
      orderBy('featured', 'desc'),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PortfolioProject, 'id'>) }));
  } catch {
    // Fallback if composite index hasn't finished building yet
    try {
      const q2 = query(collection(db, 'projects'), where('published', '==', true));
      const snap2 = await getDocs(q2);
      const list = snap2.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PortfolioProject, 'id'>) }));
      return list.sort((a, b) => Number(b.featured) - Number(a.featured));
    } catch {
      return [];
    }
  }
}

export async function fetchPublishedTestimonials(): Promise<TestimonialItem[]> {
  if (!isFirebaseConfigured || !db) return [];
  try {
    const q = query(collection(db, 'testimonials'), where('published', '==', true));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TestimonialItem, 'id'>) }));
  } catch {
    return [];
  }
}

// ============================================================
// ENQUIRIES (Public create w/ validation + User history + Admin manage)
// ============================================================

export async function submitEnquiry(payload: {
  name: string;
  email: string;
  company?: string;
  whatsappNumber?: string;
  service: string;
  type: 'contact' | 'project';
  message: string;
  userId: string | null;
}): Promise<string> {
  const firestore = assertDb();
  const cleanData = {
    name: sanitizePlainText(payload.name),
    email: sanitizePlainText(payload.email).toLowerCase(),
    company: sanitizePlainText(payload.company || ''),
    whatsappNumber: sanitizePlainText(payload.whatsappNumber || ''),
    service: sanitizePlainText(payload.service),
    type: payload.type,
    message: sanitizePlainText(payload.message),
    status: 'pending' as EnquiryStatus,
    userId: payload.userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  // Prefer server-side callable if deployed (adds rate limiting)
  if (functionsClient) {
    try {
      const fn = httpsCallable<typeof cleanData, { id: string }>(functionsClient, 'submitEnquiry');
      const res = await fn({
        ...cleanData,
        createdAt: undefined,
        updatedAt: undefined,
      } as never);
      if (res.data?.id) return res.data.id;
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'functions/resource-exhausted' || code === 'functions/invalid-argument') {
        throw err;
      }
      // Fall back to direct Firestore write (still protected by firestore.rules) if function isn't deployed
    }
  }

  const refDoc = await addDoc(collection(firestore, 'enquiries'), cleanData);
  return refDoc.id;
}

export async function fetchUserEnquiries(userId: string): Promise<EnquiryItem[]> {
  const firestore = assertDb();
  try {
    const q = query(
      collection(firestore, 'enquiries'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EnquiryItem, 'id'>) }));
  } catch {
    const q2 = query(collection(firestore, 'enquiries'), where('userId', '==', userId));
    const snap2 = await getDocs(q2);
    return snap2.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EnquiryItem, 'id'>) }));
  }
}

// ============================================================
// USER PROFILE
// ============================================================

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const firestore = assertDb();
  const snap = await getDoc(doc(firestore, 'users', uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

export async function updateOwnProfile(
  uid: string,
  updates: { fullName: string; whatsappNumber?: string; whatsappConsent: boolean; emailVerified?: boolean }
): Promise<void> {
  const firestore = assertDb();
  const body: Record<string, unknown> = {
    fullName: sanitizePlainText(updates.fullName),
    whatsappNumber: sanitizePlainText(updates.whatsappNumber || ''),
    whatsappConsent: Boolean(updates.whatsappConsent),
    updatedAt: serverTimestamp(),
  };
  if (typeof updates.emailVerified === 'boolean') {
    body.emailVerified = updates.emailVerified;
  }
  await updateDoc(doc(firestore, 'users', uid), body);
}

// ============================================================
// CLOUD FUNCTIONS HELPERS (Admin role verification & WhatsApp welcome)
// ============================================================

export async function verifyAndSyncAdminRole(): Promise<boolean> {
  if (!functionsClient) return false;
  try {
    const fn = httpsCallable<Record<string, never>, { isAdmin: boolean }>(
      functionsClient,
      'ensureAdminRole'
    );
    const res = await fn({});
    return Boolean(res.data?.isAdmin);
  } catch {
    return false;
  }
}

export async function sendEmailOtpCode(): Promise<{ status: string; expiresInMinutes?: number }> {
  if (!functionsClient) throw new Error('Cloud Functions not initialized yet.');
  const fn = httpsCallable<Record<string, never>, { status: string; expiresInMinutes?: number }>(
    functionsClient,
    'sendEmailOtp'
  );
  const res = await fn({});
  return res.data;
}

export async function verifyEmailOtpCode(code: string): Promise<{
  verified: boolean;
  welcomeEmail?: string;
}> {
  if (!functionsClient) throw new Error('Cloud Functions not initialized yet.');
  const fn = httpsCallable<
    { code: string; siteUrl: string },
    { verified: boolean; welcomeEmail?: string }
  >(functionsClient, 'verifyEmailOtp');
  const siteUrl = import.meta.env.VITE_PUBLIC_SITE_URL?.trim() || window.location.origin;
  const res = await fn({ code, siteUrl });
  return res.data;
}

export async function requestWelcomeEmail(): Promise<{
  status: 'sent' | 'skipped' | 'failed';
  reason?: string;
}> {
  if (!functionsClient) return { status: 'skipped', reason: 'Functions unavailable' };
  try {
    const fn = httpsCallable<
      { siteUrl: string },
      { status: 'sent' | 'skipped' | 'failed'; reason?: string }
    >(functionsClient, 'sendWelcomeEmail');
    const siteUrl = import.meta.env.VITE_PUBLIC_SITE_URL?.trim() || window.location.origin;
    const res = await fn({ siteUrl });
    return res.data;
  } catch (err) {
    return { status: 'skipped', reason: err instanceof Error ? err.message : 'Not configured' };
  }
}

export async function requestWelcomeNotification(): Promise<{
  status: 'sent' | 'skipped' | 'failed';
  reason?: string;
}> {
  if (!functionsClient) return { status: 'skipped', reason: 'Functions unavailable' };
  try {
    const fn = httpsCallable<
      { siteUrl: string },
      { status: 'sent' | 'skipped' | 'failed'; reason?: string }
    >(functionsClient, 'sendWelcomeWhatsApp');
    const siteUrl = import.meta.env.VITE_PUBLIC_SITE_URL?.trim() || window.location.origin;
    const res = await fn({ siteUrl });
    return res.data;
  } catch (err) {
    return { status: 'skipped', reason: err instanceof Error ? err.message : 'Not configured' };
  }
}

// ============================================================
// STORAGE UPLOADS (with strict MIME & size validation)
// ============================================================

export async function uploadMediaFile(
  file: File,
  folder: 'projects/images' | 'projects/videos' | 'site',
  onProgress?: (percent: number) => void
): Promise<string> {
  const kind = folder === 'projects/videos' ? 'video' : 'image';
  const validationError = validateMediaFile(file, kind);
  if (validationError) throw new Error(validationError);

  const st = assertStorage();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const path = `${folder}/${Date.now()}_${crypto.randomUUID().slice(0, 8)}_${safeName}`;
  const storageRef = ref(st, path);

  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
      cacheControl: 'public, max-age=86400',
    });
    task.on(
      'state_changed',
      (snap) => {
        if (onProgress && snap.totalBytes > 0) {
          onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      (error) => reject(error),
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export async function deleteStorageByUrl(url: string): Promise<void> {
  if (!isFirebaseConfigured || !storage || !url) return;
  try {
    const fileRef = ref(storage, url);
    await deleteObject(fileRef);
  } catch {
    // File may already be removed or external URL
  }
}

// ============================================================
// ADMIN CRUD OPERATIONS
// ============================================================

export async function logAdminActivity(
  actorEmail: string,
  action: string,
  target: string,
  entityType = 'general',
  entityId?: string
): Promise<void> {
  if (!isFirebaseConfigured || !db || !auth?.currentUser) return;
  try {
    await addDoc(collection(db, 'activity_logs'), {
      actorUid: auth.currentUser.uid,
      actorEmail,
      action: sanitizePlainText(action).slice(0, 80),
      entityType: sanitizePlainText(entityType).slice(0, 60),
      entityId: entityId ? sanitizePlainText(entityId).slice(0, 128) : null,
      summary: sanitizePlainText(`${action}: ${target}`).slice(0, 500),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking audit log attempt
  }
}

export async function adminFetchAllUsers(): Promise<UserProfile[]> {
  const firestore = assertDb();
  const snap = await getDocs(collection(firestore, 'users'));
  return snap.docs.map((d) => d.data() as UserProfile);
}

export async function adminToggleUserDisabled(
  uid: string,
  disabled: boolean,
  actorEmail: string,
  targetEmail: string
): Promise<void> {
  const firestore = assertDb();
  await updateDoc(doc(firestore, 'users', uid), {
    disabled,
    updatedAt: serverTimestamp(),
  });
  await logAdminActivity(actorEmail, disabled ? 'Disabled user' : 'Enabled user', targetEmail);
}

export async function adminFetchAllProjects(): Promise<PortfolioProject[]> {
  const firestore = assertDb();
  const snap = await getDocs(collection(firestore, 'projects'));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PortfolioProject, 'id'>) }));
}

export async function adminSaveProject(
  data: Omit<PortfolioProject, 'id' | 'createdAt' | 'updatedAt'>,
  actorEmail: string,
  existingId?: string
): Promise<string> {
  const firestore = assertDb();
  const clean = {
    title: sanitizePlainText(data.title),
    description: sanitizePlainText(data.description),
    category: sanitizePlainText(data.category),
    technologies: data.technologies.map((t) => sanitizePlainText(t)).filter(Boolean).slice(0, 20),
    imageUrls: data.imageUrls.map((u) => sanitizeHttpUrl(u)).filter(Boolean).slice(0, 10),
    videoUrl: sanitizeHttpUrl(data.videoUrl),
    liveUrl: sanitizeHttpUrl(data.liveUrl),
    repoUrl: sanitizeHttpUrl(data.repoUrl),
    featured: Boolean(data.featured),
    published: Boolean(data.published),
    updatedAt: serverTimestamp(),
  };

  if (existingId) {
    await updateDoc(doc(firestore, 'projects', existingId), clean);
    await logAdminActivity(actorEmail, 'Updated project', clean.title);
    return existingId;
  }
  const docRef = await addDoc(collection(firestore, 'projects'), {
    ...clean,
    createdAt: serverTimestamp(),
  });
  await logAdminActivity(actorEmail, 'Created project', clean.title);
  return docRef.id;
}

export async function adminDeleteProject(id: string, title: string, actorEmail: string): Promise<void> {
  const firestore = assertDb();
  await deleteDoc(doc(firestore, 'projects', id));
  await logAdminActivity(actorEmail, 'Deleted project', title);
}

export async function adminSaveProduct(product: ProductShowcase, actorEmail: string): Promise<void> {
  const firestore = assertDb();
  const refDoc = doc(firestore, 'products', product.id);
  const existing = await getDoc(refDoc);
  const clean: Record<string, unknown> = {
    name: sanitizePlainText(product.name),
    tagline: sanitizePlainText(product.tagline),
    description: sanitizePlainText(product.description),
    category: sanitizePlainText(product.category),
    status: product.status,
    accentColor: product.accentColor,
    iconName: sanitizePlainText(product.iconName) || 'Box',
    liveUrl: sanitizeHttpUrl(product.liveUrl),
    order: Number(product.order) || 1,
    updatedAt: serverTimestamp(),
  };
  if (!existing.exists()) {
    clean.createdAt = serverTimestamp();
  }
  await setDoc(refDoc, clean, { merge: true });
  await logAdminActivity(actorEmail, `Updated product (${product.status})`, product.name, 'product', product.id);
}

export async function adminSeedDefaultProducts(actorEmail: string): Promise<void> {
  for (const p of DEFAULT_PRODUCTS) {
    await adminSaveProduct(p, actorEmail);
  }
}

export async function adminSaveService(service: ServiceItem, actorEmail: string): Promise<void> {
  const firestore = assertDb();
  const id = service.id || `svc-${Date.now()}`;
  const refDoc = doc(firestore, 'services', id);
  const existing = await getDoc(refDoc);
  const body: Record<string, unknown> = {
    title: sanitizePlainText(service.title),
    description: sanitizePlainText(service.description),
    iconName: sanitizePlainText(service.iconName) || 'Code2',
    category: sanitizePlainText(service.category || 'Software'),
    order: Number(service.order) || 1,
    updatedAt: serverTimestamp(),
  };
  if (!existing.exists()) {
    body.createdAt = serverTimestamp();
  }
  await setDoc(refDoc, body, { merge: true });
  await logAdminActivity(actorEmail, 'Saved service', service.title, 'service', id);
}

export async function adminDeleteService(id: string, title: string, actorEmail: string): Promise<void> {
  const firestore = assertDb();
  await deleteDoc(doc(firestore, 'services', id));
  await logAdminActivity(actorEmail, 'Deleted service', title);
}

export async function adminSeedDefaultServices(actorEmail: string): Promise<void> {
  for (const s of DEFAULT_SERVICES) {
    await adminSaveService(s, actorEmail);
  }
}

export async function adminFetchAllTestimonials(): Promise<TestimonialItem[]> {
  const firestore = assertDb();
  const snap = await getDocs(collection(firestore, 'testimonials'));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TestimonialItem, 'id'>) }));
}

export async function adminSaveTestimonial(
  data: Omit<TestimonialItem, 'id' | 'createdAt' | 'updatedAt'>,
  actorEmail: string,
  existingId?: string
): Promise<string> {
  const firestore = assertDb();
  const clean = {
    authorName: sanitizePlainText(data.authorName),
    authorRole: sanitizePlainText(data.authorRole),
    company: sanitizePlainText(data.company || ''),
    quote: sanitizePlainText(data.quote),
    rating: Math.min(5, Math.max(1, Number(data.rating) || 5)),
    published: Boolean(data.published),
    updatedAt: serverTimestamp(),
  };
  if (existingId) {
    await updateDoc(doc(firestore, 'testimonials', existingId), clean);
    await logAdminActivity(actorEmail, 'Updated testimonial', clean.authorName);
    return existingId;
  }
  const docRef = await addDoc(collection(firestore, 'testimonials'), {
    ...clean,
    createdAt: serverTimestamp(),
  });
  await logAdminActivity(actorEmail, 'Added testimonial', clean.authorName);
  return docRef.id;
}

export async function adminDeleteTestimonial(id: string, name: string, actorEmail: string): Promise<void> {
  const firestore = assertDb();
  await deleteDoc(doc(firestore, 'testimonials', id));
  await logAdminActivity(actorEmail, 'Deleted testimonial', name);
}

export async function adminFetchAllEnquiries(): Promise<EnquiryItem[]> {
  const firestore = assertDb();
  try {
    const q = query(collection(firestore, 'enquiries'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EnquiryItem, 'id'>) }));
  } catch {
    const snap = await getDocs(collection(firestore, 'enquiries'));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EnquiryItem, 'id'>) }));
  }
}

export async function adminUpdateEnquiryStatus(
  id: string,
  status: EnquiryStatus,
  adminNotes: string,
  actorEmail: string,
  enquiryName: string
): Promise<void> {
  const firestore = assertDb();
  await updateDoc(doc(firestore, 'enquiries', id), {
    status,
    adminNotes: sanitizePlainText(adminNotes),
    updatedAt: serverTimestamp(),
  });
  await logAdminActivity(actorEmail, `Marked enquiry ${status}`, enquiryName);
}

export async function adminDeleteEnquiry(id: string, name: string, actorEmail: string): Promise<void> {
  const firestore = assertDb();
  await deleteDoc(doc(firestore, 'enquiries', id));
  await logAdminActivity(actorEmail, 'Deleted enquiry', name);
}

export async function adminSaveSiteSettings(settings: SiteSettings, actorEmail: string): Promise<void> {
  const firestore = assertDb();
  await setDoc(
    doc(firestore, 'settings', 'site'),
    {
      companyName: sanitizePlainText(settings.companyName),
      tagline: sanitizePlainText(settings.tagline),
      founderName: sanitizePlainText(settings.founderName),
      businessEmail: sanitizePlainText(settings.businessEmail),
      locationLine1: sanitizePlainText(settings.locationLine1),
      locationLine2: sanitizePlainText(settings.locationLine2),
      heroHeadline: sanitizePlainText(settings.heroHeadline),
      heroDescription: sanitizePlainText(settings.heroDescription),
      heroBackgroundUrl: sanitizeHttpUrl(settings.heroBackgroundUrl),
      introHeading: sanitizePlainText(settings.introHeading),
      introBody: sanitizePlainText(settings.introBody),
      visionStatement: sanitizePlainText(settings.visionStatement),
      footerDescription: sanitizePlainText(settings.footerDescription),
      socialLinks: {
        instagram: sanitizeHttpUrl(settings.socialLinks.instagram),
        facebook: sanitizeHttpUrl(settings.socialLinks.facebook),
        telegram: sanitizeHttpUrl(settings.socialLinks.telegram),
        discord: sanitizeHttpUrl(settings.socialLinks.discord),
        whatsapp: sanitizePlainText(settings.socialLinks.whatsapp),
        email: sanitizePlainText(settings.socialLinks.email),
      },
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
  await logAdminActivity(actorEmail, 'Updated site CMS settings', 'settings/site');
}

export async function adminFetchNotificationSettings(): Promise<NotificationSettings> {
  const firestore = assertDb();
  const snap = await getDoc(doc(firestore, 'settings', 'notifications'));
  if (!snap.exists()) return DEFAULT_NOTIFICATION_SETTINGS;
  return { ...DEFAULT_NOTIFICATION_SETTINGS, ...(snap.data() as Partial<NotificationSettings>) };
}

export async function adminSaveNotificationSettings(
  settings: NotificationSettings,
  actorEmail: string
): Promise<void> {
  const firestore = assertDb();
  await setDoc(
    doc(firestore, 'settings', 'notifications'),
    {
      whatsappEnabled: Boolean(settings.whatsappEnabled),
      provider: settings.whatsappEnabled ? 'meta_cloud_api' : 'disabled',
      templateName: sanitizePlainText(settings.templateName) || 'rikzen_welcome',
      templateLanguage: sanitizePlainText(settings.templateLanguage) || 'en',
      defaultWebsiteUrl: sanitizeHttpUrl(settings.defaultWebsiteUrl),
      welcomeMessagePreview: sanitizePlainText(settings.welcomeMessagePreview),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
  await logAdminActivity(
    actorEmail,
    settings.whatsappEnabled ? 'Enabled WhatsApp notifications' : 'Disabled WhatsApp notifications',
    'settings/notifications'
  );
}

export async function adminFetchNotificationLogs(): Promise<NotificationLog[]> {
  const firestore = assertDb();
  const constraints: QueryConstraint[] = [limit(50)];
  try {
    const q = query(collection(firestore, 'notifications'), orderBy('createdAt', 'desc'), ...constraints);
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationLog, 'id'>) }));
  } catch {
    const snap = await getDocs(query(collection(firestore, 'notifications'), ...constraints));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationLog, 'id'>) }));
  }
}

export async function adminFetchActivityLogs(): Promise<ActivityLog[]> {
  const firestore = assertDb();
  try {
    const q = query(collection(firestore, 'activity_logs'), orderBy('createdAt', 'desc'), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ActivityLog, 'id'>) }));
  } catch {
    return [];
  }
}
