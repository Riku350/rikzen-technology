import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import * as admin from 'firebase-admin';
import * as crypto from 'crypto';
import * as nodemailer from 'nodemailer';

admin.initializeApp();
const db = admin.firestore();

const AUTHORIZED_ADMIN_EMAIL = 'godrikuop@gmail.com';
const REGION = 'asia-south1';

// Secrets stored ONLY in Google Cloud Secret Manager (NEVER in frontend or Firestore!)
const WHATSAPP_ACCESS_TOKEN = defineSecret('WHATSAPP_ACCESS_TOKEN');
const WHATSAPP_PHONE_NUMBER_ID = defineSecret('WHATSAPP_PHONE_NUMBER_ID');

// Email SMTP Secrets (works with Gmail App Password, Resend SMTP, or Brevo SMTP!)
const SMTP_HOST = defineSecret('SMTP_HOST');
const SMTP_USER = defineSecret('SMTP_USER');
const SMTP_PASS = defineSecret('SMTP_PASS');
const SMTP_FROM = defineSecret('SMTP_FROM');

function stripHtml(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/<[^>]*>/g, '').trim().slice(0, maxLen);
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function maskPhone(digits: string): string {
  if (digits.length <= 4) return '****';
  return `${'*'.repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`;
}

function hashOtp(otp: string, uid: string): string {
  return crypto.createHash('sha256').update(`${uid}:${otp}`).digest('hex');
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function createSmtpTransporter() {
  const host = SMTP_HOST.value()?.trim();
  const user = SMTP_USER.value()?.trim();
  const pass = SMTP_PASS.value()?.trim();
  if (!host || !user || !pass) return null;

  // Brevo recommends STARTTLS on port 587; Gmail/Resend work seamlessly on SSL port 465.
  const isBrevo = host.toLowerCase().includes('brevo.com');
  return nodemailer.createTransport({
    host,
    port: isBrevo ? 587 : 465,
    secure: !isBrevo,
    auth: { user, pass },
  });
}

function buildOtpHtml(userName: string, otp: string): string {
  const safeName = escapeHtml(userName || 'Friend');
  return `<!doctype html>
<html>
<body style="margin:0;padding:24px;background:#F1F7FF;font-family:Inter,Segoe UI,Arial,sans-serif;color:#263449;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #DCEAFE;">
    <tr>
      <td style="background:linear-gradient(135deg,#172B4D 0%,#398BFA 100%);padding:28px 32px;color:#FFFFFF;">
        <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#A7E8D0;font-weight:700;">RIKZEN TECHNOLOGY</div>
        <h1 style="margin:8px 0 0;font-size:22px;line-height:1.3;">Verify Your Email Address</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:28px 32px;">
        <p style="margin:0 0 14px;font-size:15px;">Hello <strong>${safeName}</strong>,</p>
        <p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#5A6B85;">
          Use the 6-digit one-time verification code (OTP) below to verify your email address for your RIKZEN TECHNOLOGY account:
        </p>
        <div style="text-align:center;background:#F1F7FF;border:1px solid #BFD6FA;border-radius:14px;padding:20px;margin:0 0 22px;">
          <span style="font-family:Consolas,Monaco,monospace;font-size:32px;font-weight:800;letter-spacing:10px;color:#172B4D;">${otp}</span>
        </div>
        <p style="margin:0 0 10px;font-size:13px;color:#5A6B85;">
          This code expires in <strong>10 minutes</strong>. Never share this OTP with anyone.
        </p>
        <p style="margin:0;font-size:12px;color:#8B9BB3;">
          If you did not request this code, you can safely ignore this email.
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:18px 32px;background:#F7FAFF;border-top:1px solid #E5EEF9;font-size:12px;color:#5A6B85;">
        <strong>RIKZEN TECHNOLOGY</strong> • "Your Ideas. Our Technology."<br />
        Barwat Sena, Bettiah, West Champaran, Bihar, India
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildWelcomeHtml(userName: string, userEmail: string, siteUrl: string): string {
  const safeName = escapeHtml(userName || 'Friend');
  const safeEmail = escapeHtml(userEmail);
  const safeSite = escapeHtml(siteUrl || '');
  const joinedDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return `<!doctype html>
<html>
<body style="margin:0;padding:24px;background:#F1F7FF;font-family:Inter,Segoe UI,Arial,sans-serif;color:#263449;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;margin:0 auto;background:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #DCEAFE;">
    <tr>
      <td style="background:linear-gradient(135deg,#091326 0%,#172B4D 50%,#398BFA 100%);padding:34px 32px;color:#FFFFFF;">
        <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#A7E8D0;font-weight:700;">Welcome to RIKZEN TECHNOLOGY</div>
        <h1 style="margin:10px 0 6px;font-size:26px;line-height:1.25;">Congratulations, ${safeName}! 🎉</h1>
        <p style="margin:0;font-size:14px;color:#DCEAFE;">Your account has been successfully created &amp; verified.</p>
      </td>
    </tr>
    <tr>
      <td style="padding:28px 32px;">
        <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">
          Thank you for becoming a part of <strong>RIKZEN TECHNOLOGY</strong>! We are excited to connect with you and help turn your ideas into powerful digital products.
        </p>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F7FAFF;border:1px solid #DCEAFE;border-radius:14px;margin:18px 0;">
          <tr>
            <td style="padding:16px 20px;font-size:13px;line-height:1.9;">
              <div><strong>Account Holder:</strong> ${safeName}</div>
              <div><strong>Registered Email:</strong> ${safeEmail}</div>
              <div><strong>Status:</strong> Verified ✓</div>
              <div><strong>Joined On:</strong> ${joinedDate}</div>
            </td>
          </tr>
        </table>

        ${
          safeSite
            ? `<div style="text-align:center;margin:24px 0;">
                <a href="${safeSite}/dashboard" style="display:inline-block;background:#398BFA;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;padding:13px 28px;border-radius:12px;">Open Your Dashboard →</a>
              </div>`
            : ''
        }

        <p style="margin:18px 0 0;font-size:13px;line-height:1.6;color:#5A6B85;">
          Need a website, Android app, or custom business software? Simply reply to this email or write to us at <a href="mailto:godrikuop@gmail.com" style="color:#398BFA;font-weight:600;">godrikuop@gmail.com</a>.
        </p>

        <p style="margin:20px 0 0;font-size:14px;color:#172B4D;">
          Warm regards,<br />
          <strong>Riku Kumar &amp; Team RIKZEN TECHNOLOGY</strong>
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:18px 32px;background:#F7FAFF;border-top:1px solid #E5EEF9;font-size:12px;color:#5A6B85;text-align:center;">
        "Your Ideas. Our Technology."<br />
        Barwat Sena, Bettiah, West Champaran, Bihar, India
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendCongratulationsEmailInternal(
  uid: string,
  userEmail: string,
  userName: string,
  siteUrl: string
): Promise<{ status: 'sent' | 'skipped' | 'failed'; reason?: string }> {
  const userRef = db.collection('users').doc(uid);
  const logRef = db.collection('notifications').doc(`email_welcome_${uid}`);

  const existing = await logRef.get();
  if (existing.exists && existing.data()?.status === 'sent') {
    return { status: 'skipped', reason: 'Welcome email already sent.' };
  }

  const transporter = createSmtpTransporter();
  if (!transporter) {
    return { status: 'skipped', reason: 'SMTP secrets not configured in Secret Manager.' };
  }

  const fromHeader = SMTP_FROM.value()?.trim() || `RIKZEN TECHNOLOGY <${SMTP_USER.value()?.trim()}>`;

  try {
    const info = await transporter.sendMail({
      from: fromHeader,
      to: userEmail,
      subject: `Congratulations ${userName}! Welcome to RIKZEN TECHNOLOGY`,
      html: buildWelcomeHtml(userName, userEmail, siteUrl),
    });

    await logRef.set({
      userId: uid,
      userName,
      channel: 'email_smtp',
      recipientMasked: userEmail.replace(/(^.).+(@.*$)/, '$1***$2'),
      status: 'sent',
      messageId: info.messageId || '',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    await userRef.set({ welcomeEmailSent: true }, { merge: true });
    return { status: 'sent' };
  } catch (err) {
    const reason = err instanceof Error ? err.message : 'SMTP send failed';
    await logRef.set({
      userId: uid,
      userName,
      channel: 'email_smtp',
      recipientMasked: userEmail.replace(/(^.).+(@.*$)/, '$1***$2'),
      status: 'failed',
      reason: reason.slice(0, 200),
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return { status: 'failed', reason };
  }
}

/**
 * Send a cryptographically secure 6-digit OTP to the authenticated user's email.
 */
export const sendEmailOtp = onCall(
  {
    region: REGION,
    secrets: [SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_FROM],
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Please sign in first.');
    }

    const uid = request.auth.uid;
    const email = request.auth.token.email;
    if (!email) {
      throw new HttpsError('failed-precondition', 'No email address associated with this account.');
    }

    if (request.auth.token.email_verified === true) {
      return { status: 'already_verified' };
    }

    const otpRef = db.collection('email_otps').doc(uid);
    const existingSnap = await otpRef.get();
    const now = Date.now();

    if (existingSnap.exists) {
      const lastSent = existingSnap.data()?.lastSentAt?.toMillis?.() || 0;
      if (now - lastSent < 60_000) {
        const waitSec = Math.ceil((60_000 - (now - lastSent)) / 1000);
        throw new HttpsError(
          'resource-exhausted',
          `Please wait ${waitSec} seconds before requesting another OTP.`
        );
      }
    }

    const transporter = createSmtpTransporter();
    if (!transporter) {
      throw new HttpsError(
        'failed-precondition',
        'Email OTP SMTP credentials are not configured yet in Firebase Secret Manager.'
      );
    }

    const userSnap = await db.collection('users').doc(uid).get();
    const userName = stripHtml(userSnap.data()?.fullName || request.auth.token.name || 'Friend', 60);

    const otp = String(crypto.randomInt(100000, 1000000));
    const otpHash = hashOtp(otp, uid);
    const fromHeader = SMTP_FROM.value()?.trim() || `RIKZEN TECHNOLOGY <${SMTP_USER.value()?.trim()}>`;

    await transporter.sendMail({
      from: fromHeader,
      to: email,
      subject: `${otp} is your RIKZEN TECHNOLOGY verification code`,
      html: buildOtpHtml(userName, otp),
    });

    await otpRef.set({
      otpHash,
      attempts: 0,
      lastSentAt: admin.firestore.Timestamp.fromMillis(now),
      expiresAt: admin.firestore.Timestamp.fromMillis(now + 10 * 60 * 1000),
    });

    return { status: 'sent', expiresInMinutes: 10 };
  }
);

/**
 * Verify the 6-digit email OTP, mark account verified, and send Congratulations email.
 */
export const verifyEmailOtp = onCall(
  {
    region: REGION,
    secrets: [SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_FROM],
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Please sign in first.');
    }

    const uid = request.auth.uid;
    const rawCode = String(request.data?.code || '').replace(/[^\d]/g, '');
    if (rawCode.length !== 6) {
      throw new HttpsError('invalid-argument', 'Please enter the 6-digit OTP code.');
    }

    const otpRef = db.collection('email_otps').doc(uid);
    const snap = await otpRef.get();
    if (!snap.exists) {
      throw new HttpsError('not-found', 'No active OTP found. Please request a new code.');
    }

    const otpData = snap.data() || {};
    const expiresAt = otpData.expiresAt?.toMillis?.() || 0;
    if (Date.now() > expiresAt) {
      await otpRef.delete();
      throw new HttpsError('deadline-exceeded', 'This OTP has expired. Please request a new code.');
    }

    const attempts = Number(otpData.attempts || 0);
    if (attempts >= 5) {
      await otpRef.delete();
      throw new HttpsError(
        'resource-exhausted',
        'Too many invalid attempts. Please request a new OTP.'
      );
    }

    const expectedHash = String(otpData.otpHash || '');
    const actualHash = hashOtp(rawCode, uid);

    if (!safeEqualHex(expectedHash, actualHash)) {
      await otpRef.update({ attempts: admin.firestore.FieldValue.increment(1) });
      throw new HttpsError(
        'invalid-argument',
        `Incorrect OTP code. ${Math.max(0, 4 - attempts)} attempts remaining.`
      );
    }

    await otpRef.delete();
    await admin.auth().updateUser(uid, { emailVerified: true });
    await db.collection('users').doc(uid).set(
      { emailVerified: true, updatedAt: admin.firestore.FieldValue.serverTimestamp() },
      { merge: true }
    );

    const userSnap = await db.collection('users').doc(uid).get();
    const userName = stripHtml(userSnap.data()?.fullName || request.auth.token.name || 'Friend', 60);
    const userEmail = request.auth.token.email || '';
    const siteUrl = stripHtml(request.data?.siteUrl, 200);

    const welcomeRes = userEmail
      ? await sendCongratulationsEmailInternal(uid, userEmail, userName, siteUrl)
      : { status: 'skipped' as const };

    return { verified: true, welcomeEmail: welcomeRes.status };
  }
);

/**
 * Send branded Congratulations Welcome Email once for verified users (e.g. Google/Gmail sign-in).
 */
export const sendWelcomeEmail = onCall(
  {
    region: REGION,
    secrets: [SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_FROM],
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Please sign in first.');
    }
    if (request.auth.token.email_verified !== true) {
      return { status: 'skipped', reason: 'Email not verified yet.' };
    }

    const uid = request.auth.uid;
    const email = request.auth.token.email || '';
    if (!email) return { status: 'skipped', reason: 'Missing email.' };

    const userSnap = await db.collection('users').doc(uid).get();
    const userName = stripHtml(userSnap.data()?.fullName || request.auth.token.name || 'Friend', 60);
    const siteUrl = stripHtml(request.data?.siteUrl, 200);

    return sendCongratulationsEmailInternal(uid, email, userName, siteUrl);
  }
);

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
