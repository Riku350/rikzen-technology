# RIKZEN TECHNOLOGY — Production Setup & Deployment Guide

This guide covers everything required to connect your real Firebase backend, configure the strictly verified administrator account (`godrikuop@gmail.com`), and optionally enable official Meta WhatsApp Cloud API welcome notifications.

> **Important:** No fake credentials, API keys, phone numbers, social media URLs, customer counts, awards, or fabricated reviews are included in this project.

---

## 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/) and create a new project (e.g., `rikzen-technology`).
2. **Authentication** → Sign-in method → Enable **Email/Password**.
   - In **Authentication → Settings → Authorized domains**, add your local dev domain (`localhost`) and production domain when deployed.
   - Optional: In **Authentication → Templates**, customize the email verification and password reset emails to show **RIKZEN TECHNOLOGY**.
   - Set the action URL in email templates to `https://<your-domain>/reset-password` (for password reset) or `https://<your-domain>/verify-email` (for verification) if you want custom branded handler pages.
3. **Cloud Firestore** → Create Database → Choose region (recommended: `asia-south1` Mumbai for India) → Start in **production mode** (our `firestore.rules` will lock it down properly).
4. **Firebase Storage** → Get Started → Choose same region (`asia-south1`).
5. **Project Settings → General → Your apps → Add Web App** → Copy the `firebaseConfig` values.

---

## 2. Configure Environment Variables (`.env`)

Copy `.env.example` to `.env` in the project root and paste your real Firebase Web App config values:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=
VITE_FIREBASE_FUNCTIONS_REGION=asia-south1
VITE_PUBLIC_SITE_URL=https://your-actual-domain
```

> **Security Note:** Never commit `.env` to Git (it is already in `.gitignore`). Never place Meta WhatsApp access tokens or Firebase Admin service account JSON files in `.env` or frontend code.

---

## 3. Install & Deploy Backend Rules, Indexes, Hosting & Functions

```bash
# 1. Install Firebase Functions dependencies
cd functions
npm install
npm run build
cd ..

# 2. Authenticate with Firebase CLI
npx firebase-tools login
npx firebase-tools use --add   # select your Firebase project

# 3. Deploy Firestore Rules, Storage Rules & Indexes
npx firebase-tools deploy --only firestore:rules,firestore:indexes,storage

# 4. Build the frontend & deploy Hosting
npm run build
npx firebase-tools deploy --only hosting
```

> **Cloud Functions Note:** Deploying Firebase Cloud Functions (`functions/`) requires the **Firebase Blaze (Pay-As-You-Go)** plan, which still includes a generous free monthly invocation quota for small/medium sites.

```bash
npx firebase-tools deploy --only functions
```

---

## 4. Authorized Admin Account Setup (`godrikuop@gmail.com`)

Admin access is strictly protected **server-side** by `firestore.rules`, `storage.rules`, custom Auth claims (`admin: true`), and `admin_roles/{uid}` — **never** just by hiding buttons in React.

1. Open your website → `/signup` → Create an account with **`godrikuop@gmail.com`**.
2. Click the Firebase **email verification link** sent to your inbox.
3. Grant the initial server-side admin role using **either** method:
   - **Method A (Automatic via Cloud Function):** Once Cloud Functions are deployed and your email is verified, logging in calls `ensureAdminRole`, which checks `email === 'godrikuop@gmail.com' && email_verified === true` and sets both the custom claim and `admin_roles/{uid}`.
   - **Method B (Manual via Firebase Console — works even on Spark free plan!):**
     1. Go to **Firestore Database** → Start collection **`admin_roles`**.
     2. Set **Document ID** = your exact Firebase Auth **UID** (from Authentication → Users).
     3. Add fields:
        - `active` (boolean): `true`
        - `email` (string): `godrikuop@gmail.com`
4. Refresh or sign in again — you can now open **`/admin`**.

No other email address can ever access `/admin` or write to `projects`, `products`, `services`, `testimonials`, `settings`, or `activity_logs`.

---

## 5. WhatsApp Welcome Notifications (Official Meta Cloud API vs Free Alternative)

### Automatic WhatsApp Cloud API (Optional — Not Always Free)
Automatic server-sent WhatsApp messages use the **official Meta WhatsApp Business Cloud API** (no unofficial bots or browser automation).

- **Pricing disclosure:** Meta provides a limited monthly free allowance for service/conversation categories depending on region and account tier, after which **utility/marketing template messages incur per-message charges set by Meta**. Review Meta's current India pricing at [Meta WhatsApp Business Pricing](https://developers.facebook.com/docs/whatsapp/pricing) before enabling.
- **Setup steps:**
  1. Create a Meta App with **WhatsApp Business** in [Meta for Developers](https://developers.facebook.com/).
  2. Create and get approval for a message template named `rikzen_welcome` (language `en`) with two body parameters: `{{1}}` = User Name, `{{2}}` = Website URL.
  3. Store credentials securely in **Firebase Functions Secret Manager** (NEVER in `.env` or Firestore):
     ```bash
     npx firebase-tools functions:secrets:set WHATSAPP_ACCESS_TOKEN
     npx firebase-tools functions:secrets:set WHATSAPP_PHONE_NUMBER_ID
     npx firebase-tools deploy --only functions:sendWelcomeWhatsApp
     ```
  4. Sign in to `/admin` → **Notifications** → Toggle **Enabled** and save.
  - Messages are sent **only** after email verification, **only** when the user explicitly checked the WhatsApp consent box, and are **deduplicated** via `notifications/welcome_{uid}`.

### 100% Free Alternative (Already Active!)
- **Firebase Email Verification** — free automated emails on signup.
- **Firebase Password Reset** — free automated reset links.
- **Pre-filled `wa.me` Welcome Button** — available on `/verify-email` and `/dashboard`! Opens WhatsApp with the welcome message pre-filled. Note: the user must tap **Send** (it does not send automatically).

---

## 6. Post-Launch Checklist

- [ ] Replace `sitemap.xml` relative URLs with your actual deployed domain.
- [ ] Add your official social links & WhatsApp number inside `/admin` → **Website CMS**.
- [ ] Click **Sync Default 6 Products to Firestore** and **Sync Default 14 Services** in `/admin`.
- [ ] Upload real portfolio projects (photos & videos) inside `/admin` → **Portfolio**.
- [ ] Add genuine customer reviews inside `/admin` → **Website CMS**.
- [ ] Test rules with `npx firebase-tools deploy --only firestore:rules --dry-run`.
- [ ] Run `npm run build` cleanly before each Hosting deploy.
