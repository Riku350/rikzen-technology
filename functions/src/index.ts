import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import * as admin from 'firebase-admin';

admin.initializeApp();
const db = admin.firestore();

const AUTHORIZED_ADMIN_EMAIL = 'godrikuop@gmail.com';
const REGION = 'asia-south1';

// Secrets are stored ONLY in Google Cloud Secret Manager (never in frontend or Firestore!)
const WHATSAPP_ACCESS_TOKEN = defineSecret('WHATSAPP_ACCESS_TOKEN');
const WHATSAPP_PHONE_NUMBER_ID = defineSecret('WHATSAPP_PHONE_NUMBER_ID');

function stripHtml(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/<[^>]*>/g, '').trim().slice(0, maxLen);
}

function maskPhone(digits: string): string {
  if (digits.length <= 4) return '****';
  return `${'*'.repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`;
}

/**
 * Server-side admin role bootstrap & verification.
 * Strictly requires Firebase Auth token with email === godrikuop@gmail.com AND email_verified === true.
 */
export const ensureAdminRole = onCall({ region: REGION }, async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Authentication required.');
  }

  const email = (request.auth.token.email || '').toLowerCase();
  const emailVerified = request.auth.token.email_verified === true;

  if (email !== AUTHORIZED_ADMIN_EMAIL || !emailVerified) {
    throw new HttpsError(
      'permission-denied',
      'Only the verified authorized administrator email may hold admin access.'
    );
  }

  const uid = request.auth.uid;
  await admin.auth().setCustomUserClaims(uid, { admin: true });
  await db.collection('admin_roles').doc(uid).set(
    {
      active: true,
      email: AUTHORIZED_ADMIN_EMAIL,
      grantedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  return { isAdmin: true };
});

/**
 * Official Meta WhatsApp Cloud API welcome message sender.
 * - Requires verified email + explicit user consent + valid phone
 * - Requires admin toggle `settings/notifications.whatsappEnabled === true`
 * - Deduplicates via `notifications` collection & user doc status
 * - Uses Secret Manager credentials (never exposed to frontend)
 */
export const sendWelcomeWhatsApp = onCall(
  {
    region: REGION,
    secrets: [WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID],
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Please sign in first.');
    }

    if (request.auth.token.email_verified !== true) {
      return { status: 'skipped', reason: 'Email not verified yet.' };
    }

    const uid = request.auth.uid;
    const userRef = db.collection('users').doc(uid);
    const notifRef = db.collection('notifications').doc(`welcome_${uid}`);

    // Deduplication check
    const existingLog = await notifRef.get();
    if (existingLog.exists && existingLog.data()?.status === 'sent') {
      return { status: 'skipped', reason: 'Welcome notification already sent.' };
    }

    const [userSnap, settingsSnap] = await Promise.all([
      userRef.get(),
      db.collection('settings').doc('notifications').get(),
    ]);

    if (!userSnap.exists) {
      return { status: 'skipped', reason: 'User profile not found.' };
    }

    const userData = userSnap.data() || {};
    if (userData.welcomeNotificationStatus === 'sent') {
      return { status: 'skipped', reason: 'Already sent.' };
    }

    const notifSettings = settingsSnap.data() || {};
    if (!notifSettings.whatsappEnabled) {
      return { status: 'skipped', reason: 'WhatsApp automation disabled by admin.' };
    }

    const rawPhone = String(userData.whatsappNumber || '').replace(/[^\d]/g, '');
    if (!userData.whatsappConsent || rawPhone.length < 10) {
      await userRef.set({ welcomeNotificationStatus: 'skipped' }, { merge: true });
      return { status: 'skipped', reason: 'User did not consent or phone missing.' };
    }

    const accessToken = WHATSAPP_ACCESS_TOKEN.value();
    const phoneNumberId = WHATSAPP_PHONE_NUMBER_ID.value();
    if (!accessToken || !phoneNumberId) {
      return {
        status: 'skipped',
        reason: 'Meta WhatsApp Cloud API secrets not configured in Secret Manager.',
      };
    }

    const userName = stripHtml(userData.fullName, 60) || 'Friend';
    const siteUrl =
      stripHtml(request.data?.siteUrl, 200) ||
      stripHtml(notifSettings.defaultWebsiteUrl, 200) ||
      'RIKZEN TECHNOLOGY';
    const templateName = stripHtml(notifSettings.templateName, 80) || 'rikzen_welcome';
    const templateLang = stripHtml(notifSettings.templateLanguage, 20) || 'en';

    const endpoint = `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: rawPhone,
          type: 'template',
          template: {
            name: templateName,
            language: { code: templateLang },
            components: [
              {
                type: 'body',
                parameters: [
                  { type: 'text', text: userName },
                  { type: 'text', text: siteUrl },
                ],
              },
            ],
          },
        }),
      });

      const body = (await response.json()) as {
        messages?: Array<{ id?: string }>;
        error?: { message?: string };
      };

      if (!response.ok) {
        const reason = body.error?.message || `Meta API HTTP ${response.status}`;
        await notifRef.set({
          userId: uid,
          userName,
          channel: 'whatsapp_cloud_api',
          recipientMasked: maskPhone(rawPhone),
          status: 'failed',
          reason: reason.slice(0, 200),
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        await userRef.set({ welcomeNotificationStatus: 'failed' }, { merge: true });
        return { status: 'failed', reason };
      }

      const messageId = body.messages?.[0]?.id || '';
      await notifRef.set({
        userId: uid,
        userName,
        channel: 'whatsapp_cloud_api',
        recipientMasked: maskPhone(rawPhone),
        status: 'sent',
        messageId,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      await userRef.set({ welcomeNotificationStatus: 'sent' }, { merge: true });

      return { status: 'sent', messageId };
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'Network error sending WhatsApp message';
      await notifRef.set({
        userId: uid,
        userName,
        channel: 'whatsapp_cloud_api',
        recipientMasked: maskPhone(rawPhone),
        status: 'failed',
        reason: reason.slice(0, 200),
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      await userRef.set({ welcomeNotificationStatus: 'failed' }, { merge: true });
      return { status: 'failed', reason };
    }
  }
);

/**
 * Validated, rate-limited enquiry submission callable.
 */
export const submitEnquiry = onCall({ region: REGION }, async (request) => {
  const data = (request.data || {}) as Record<string, unknown>;
  const name = stripHtml(data.name, 100);
  const email = stripHtml(data.email, 120).toLowerCase();
  const company = stripHtml(data.company, 120);
  const whatsappNumber = stripHtml(data.whatsappNumber, 20);
  const service = stripHtml(data.service, 120);
  const type = data.type === 'contact' ? 'contact' : 'project';
  const message = stripHtml(data.message, 3000);

  if (name.length < 2 || !email.includes('@') || !service || message.length < 10) {
    throw new HttpsError('invalid-argument', 'Please fill out all required enquiry fields.');
  }

  // Basic rate-limiting: max 1 enquiry per email per 30 seconds
  const recentCutoff = admin.firestore.Timestamp.fromMillis(Date.now() - 30_000);
  const recent = await db
    .collection('enquiries')
    .where('email', '==', email)
    .where('createdAt', '>=', recentCutoff)
    .limit(1)
    .get();

  if (!recent.empty) {
    throw new HttpsError(
      'resource-exhausted',
      'Please wait 30 seconds before submitting another enquiry.'
    );
  }

  const docRef = await db.collection('enquiries').add({
    name,
    email,
    company: company || '',
    whatsappNumber: whatsappNumber || '',
    service,
    type,
    message,
    status: 'pending',
    userId: request.auth?.uid || null,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { id: docRef.id };
});
