import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile as updateAuthProfile,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
  type User,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { AUTHORIZED_ADMIN_EMAIL } from '../lib/constants';
import {
  fetchUserProfile,
  verifyAndSyncAdminRole,
  requestWelcomeNotification,
  requestWelcomeEmail,
} from '../lib/firestore';
import { sanitizePlainText, normalizeWhatsAppDigits } from '../lib/validation';
import type { UserProfile } from '../types';

interface SignupInput {
  fullName: string;
  email: string;
  password: string;
  whatsappNumber?: string;
  whatsappConsent: boolean;
  acceptedTerms: boolean;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  adminChecking: boolean;
  isConfigured: boolean;
  login: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  signup: (input: SignupInput) => Promise<void>;
  logout: () => Promise<void>;
  resendVerification: () => Promise<void>;
  refreshUser: () => Promise<void>;
  sendResetEmail: (email: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecking, setAdminChecking] = useState(false);

  const checkAdminAuthorization = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser || !db) {
      setIsAdmin(false);
      return;
    }

    // Strict client-side pre-check ONLY for UI gating; real authorization is enforced
    // server-side via Firestore Security Rules, Storage Rules, custom claims, and Cloud Functions.
    if (
      firebaseUser.email?.toLowerCase() !== AUTHORIZED_ADMIN_EMAIL ||
      !firebaseUser.emailVerified
    ) {
      setIsAdmin(false);
      return;
    }

    setAdminChecking(true);
    try {
      // Check custom token claim first
      let tokenResult = await firebaseUser.getIdTokenResult();
      if (tokenResult.claims.admin === true) {
        setIsAdmin(true);
        return;
      }

      // Check Firestore admin_roles/{uid} doc (server/console managed only)
      const roleSnap = await getDoc(doc(db, 'admin_roles', firebaseUser.uid));
      if (roleSnap.exists() && roleSnap.data()?.active === true) {
        setIsAdmin(true);
        return;
      }

      // Attempt server-side callable sync (verifies verified email == godrikuop@gmail.com)
      const synced = await verifyAndSyncAdminRole();
      if (synced) {
        tokenResult = await firebaseUser.getIdTokenResult(true);
        setIsAdmin(tokenResult.claims.admin === true);
        return;
      }

      setIsAdmin(false);
    } catch {
      setIsAdmin(false);
    } finally {
      setAdminChecking(false);
    }
  }, []);

  const loadProfile = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser || !db) {
      setProfile(null);
      return;
    }
    try {
      const data = await fetchUserProfile(firebaseUser.uid);
      setProfile(data);
    } catch {
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await Promise.all([loadProfile(firebaseUser), checkAdminAuthorization(firebaseUser)]);
      } else {
        setProfile(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [loadProfile, checkAdminAuthorization]);

  const login = useCallback(async (email: string, password: string, rememberMe: boolean) => {
    if (!auth) throw new Error('Firebase is not configured yet. Please add your credentials in .env.');
    await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    if (db) {
      const userProfile = await fetchUserProfile(cred.user.uid);
      if (userProfile?.disabled) {
        await signOut(auth);
        throw new Error('This account has been disabled by an administrator.');
      }
      setProfile(userProfile);
    }
    await checkAdminAuthorization(cred.user);
  }, [checkAdminAuthorization]);

  const loginWithGoogle = useCallback(async () => {
    if (!auth || !googleProvider) {
      throw new Error('Firebase is not configured yet.');
    }
    await setPersistence(auth, browserLocalPersistence);
    const cred = await signInWithPopup(auth, googleProvider);

    if (db) {
      const existing = await fetchUserProfile(cred.user.uid);
      if (existing) {
        if (existing.disabled) {
          await signOut(auth);
          throw new Error('This account has been disabled by an administrator.');
        }
        setProfile(existing);
      } else {
        // Create Firestore profile on first Google Sign-In (never stores passwords!)
        const cleanName = sanitizePlainText(
          cred.user.displayName || cred.user.email?.split('@')[0] || 'User'
        ).slice(0, 100);
        const userDoc = {
          uid: cred.user.uid,
          fullName: cleanName.length >= 2 ? cleanName : 'User',
          email: cred.user.email || '',
          whatsappNumber: '',
          whatsappConsent: false,
          acceptedTerms: true,
          role: 'user' as const,
          disabled: false,
          emailVerified: Boolean(cred.user.emailVerified),
          welcomeNotificationStatus: 'pending' as const,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(doc(db, 'users', cred.user.uid), userDoc);
        setProfile({ ...userDoc, createdAt: new Date(), updatedAt: new Date() });

        // Send branded Congratulations Welcome Email once (safe non-blocking; skipped if SMTP not set)
        if (cred.user.emailVerified) {
          requestWelcomeEmail().catch(() => undefined);
        }
      }
    }

    await checkAdminAuthorization(cred.user);
  }, [checkAdminAuthorization]);

  const signup = useCallback(async (input: SignupInput) => {
    if (!auth || !db) {
      throw new Error('Firebase is not configured yet. Please add your credentials in .env.');
    }
    const cleanName = sanitizePlainText(input.fullName);
    const cleanPhone = normalizeWhatsAppDigits(input.whatsappNumber);
    const cred = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password);

    await updateAuthProfile(cred.user, { displayName: cleanName });

    // NEVER store passwords in Firestore!
    const userDoc: Record<string, unknown> = {
      uid: cred.user.uid,
      fullName: cleanName,
      email: cred.user.email || input.email.trim().toLowerCase(),
      whatsappNumber: cleanPhone,
      whatsappConsent: Boolean(input.whatsappConsent && cleanPhone.length >= 10),
      acceptedTerms: true,
      role: 'user',
      disabled: false,
      emailVerified: false,
      welcomeNotificationStatus: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'users', cred.user.uid), userDoc);

    // Send Firebase email verification
    await sendEmailVerification(cred.user);

    setProfile({
      uid: cred.user.uid,
      fullName: cleanName,
      email: cred.user.email || input.email.trim().toLowerCase(),
      whatsappNumber: cleanPhone,
      whatsappConsent: Boolean(input.whatsappConsent && cleanPhone.length >= 10),
      acceptedTerms: true,
      role: 'user',
      disabled: false,
      emailVerified: false,
      welcomeNotificationStatus: 'pending',
      createdAt: new Date(),
    });
  }, []);

  const logout = useCallback(async () => {
    if (!auth) return;
    await signOut(auth);
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
  }, []);

  const resendVerification = useCallback(async () => {
    if (!auth?.currentUser) throw new Error('No signed-in user found.');
    await sendEmailVerification(auth.currentUser);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!auth?.currentUser) return;
    await auth.currentUser.reload();
    const updated = auth.currentUser;
    setUser({ ...updated } as User);

    if (db && updated.emailVerified) {
      try {
        await setDoc(
          doc(db, 'users', updated.uid),
          { emailVerified: true, updatedAt: serverTimestamp() },
          { merge: true }
        );
      } catch {
        // Ignore if disabled or restricted
      }

      // Attempt official server-side WhatsApp & Email welcome notifications AFTER verified signup
      // (both deduplicated on server; safely skipped if secrets/settings aren't enabled)
      await Promise.allSettled([requestWelcomeNotification(), requestWelcomeEmail()]);
    }

    await Promise.all([loadProfile(updated), checkAdminAuthorization(updated)]);
  }, [loadProfile, checkAdminAuthorization]);

  const sendResetEmail = useCallback(async (email: string) => {
    if (!auth) throw new Error('Firebase is not configured yet. Please add your credentials in .env.');
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    if (!auth?.currentUser || !auth.currentUser.email) {
      throw new Error('Please sign in again to change your password.');
    }
    const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
    await reauthenticateWithCredential(auth.currentUser, credential);
    await updatePassword(auth.currentUser, newPassword);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (auth?.currentUser) {
      await loadProfile(auth.currentUser);
    }
  }, [loadProfile]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAdmin,
        adminChecking,
        isConfigured: isFirebaseConfigured,
        login,
        loginWithGoogle,
        signup,
        logout,
        resendVerification,
        refreshUser,
        sendResetEmail,
        changePassword,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
