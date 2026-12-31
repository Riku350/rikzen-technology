import { z } from 'zod';
import DOMPurify from 'dompurify';

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];
export const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm'];

/** Strip any HTML tags from plain-text user input before storage/display. */
export function sanitizePlainText(input: string): string {
  return DOMPurify.sanitize(input, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }).trim();
}

/** Allow only safe external URLs (http/https) to prevent javascript: XSS links. */
export function sanitizeHttpUrl(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

/** Normalize a phone/WhatsApp number to digits only (international format without +). */
export function normalizeWhatsAppDigits(raw?: string): string {
  if (!raw) return '';
  return raw.replace(/[^\d]/g, '').slice(0, 15);
}

/** Build a safe wa.me link with a pre-filled message. NOTE: user must still press Send. */
export function buildWaMeUrl(phoneDigits: string, message: string): string {
  const digits = normalizeWhatsAppDigits(phoneDigits);
  const encoded = encodeURIComponent(message);
  return digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export function getFirebaseErrorMessage(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please log in or reset your password.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 8 characters with letters and numbers.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/user-disabled':
      return 'This account has been disabled by an administrator. Contact godrikuop@gmail.com.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    case 'auth/requires-recent-login':
      return 'For security, please enter your current password or sign in again before making this change.';
    case 'auth/expired-action-code':
      return 'This link has expired. Please request a new reset or verification email.';
    case 'auth/invalid-action-code':
      return 'This link is invalid or has already been used.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing. Please try again.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not yet authorized in Firebase Console. Add it under Authentication → Settings → Authorized domains.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled yet in Firebase Console (Authentication → Sign-in method).';
    case 'permission-denied':
      return 'You do not have permission to perform this action.';
    case 'unauthenticated':
      return 'Please sign in to continue.';
    default:
      if (err instanceof Error && err.message && !err.message.startsWith('Firebase:')) {
        return err.message;
      }
      return 'Something went wrong. Please try again.';
  }
}

export const signupSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
    email: z.string().trim().email('Please enter a valid email address').max(120),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128)
      .regex(/[A-Za-z]/, 'Password must include at least one letter')
      .regex(/[0-9]/, 'Password must include at least one number'),
    confirmPassword: z.string(),
    whatsappNumber: z
      .string()
      .trim()
      .optional()
      .refine(
        (val) => !val || normalizeWhatsAppDigits(val).length >= 10,
        'Enter a valid WhatsApp number with country code (e.g. +91...)'
      ),
    whatsappConsent: z.boolean(),
    acceptedTerms: z.literal(true, {
      errorMap: () => ({ message: 'You must accept the Terms and Conditions to continue.' }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  });

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Please enter your password'),
  rememberMe: z.boolean(),
});

export const enquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(80),
  email: z.string().trim().email('Please enter a valid email address').max(120),
  company: z.string().trim().max(100).optional(),
  whatsappNumber: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || normalizeWhatsAppDigits(val).length >= 10,
      'Enter a valid phone/WhatsApp number (minimum 10 digits)'
    ),
  service: z.string().trim().min(1, 'Please select a service').max(100),
  type: z.enum(['contact', 'project']),
  message: z.string().trim().min(10, 'Please share a brief description (at least 10 characters)').max(2000),
  // Honeypot anti-spam field
  website_hp: z.string().max(0).optional(),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
  whatsappNumber: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || normalizeWhatsAppDigits(val).length >= 10,
      'Enter a valid WhatsApp number with country code'
    ),
  whatsappConsent: z.boolean(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .max(128)
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmNewPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    path: ['confirmNewPassword'],
    message: 'New passwords do not match.',
  });

export function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { score: 25, label: 'Weak', color: 'bg-rose-500' };
  if (score <= 2) return { score: 50, label: 'Fair', color: 'bg-amber-500' };
  if (score <= 3) return { score: 75, label: 'Good', color: 'bg-[#398BFA]' };
  return { score: 100, label: 'Strong', color: 'bg-emerald-500' };
}

/** Validate an uploaded image or video file client-side (also enforced by storage.rules). */
export function validateMediaFile(file: File, kind: 'image' | 'video'): string | null {
  if (kind === 'image') {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return 'Only JPEG, PNG, WebP, AVIF, or GIF images are allowed.';
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return 'Image must be 10 MB or smaller.';
    }
  } else {
    if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
      return 'Only MP4 or WebM videos are allowed.';
    }
    if (file.size > MAX_VIDEO_BYTES) {
      return 'Video must be 50 MB or smaller.';
    }
  }
  return null;
}

export function formatDate(value: unknown): string {
  if (!value) return '—';
  let date: Date | null = null;
  if (value instanceof Date) {
    date = value;
  } else if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) date = parsed;
  } else if (typeof value === 'object' && value !== null && 'toDate' in value) {
    const fn = (value as { toDate: () => Date }).toDate;
    if (typeof fn === 'function') date = fn();
  }
  if (!date) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
