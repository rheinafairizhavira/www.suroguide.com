import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { ADMIN_BOOTSTRAP_EMAIL, auth, googleProvider } from '../lib/firebase';
import {
  ensureUserProfile,
  recordUsageLog,
  type PlanId,
  type UserProfile,
} from '../lib/firestoreService';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  authBusy: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<UserProfile | null>;
  switchGoogleAccount: () => Promise<UserProfile | null>;
  signOutUser: () => Promise<void>;
  refreshProfile: () => Promise<UserProfile | null>;
  setLocalProfilePatch: (patch: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const hydrateUser = useCallback(async (u: User | null) => {
    setUser(u);
    if (!u) {
      setProfile(null);
      return null;
    }
    try {
      const p = await ensureUserProfile({
        uid: u.uid,
        email: u.email,
        displayName: u.displayName,
        photoURL: u.photoURL,
      });
      setProfile(p);
      setAuthError(null);
      return p;
    } catch (err) {
      console.error('Gagal memuat profil Firestore:', err);
      setAuthError('Gagal sinkronisasi profil cloud. Pastikan akun Google terverifikasi.');
      return null;
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      await hydrateUser(u);
      setAuthReady(true);
    });
    return () => unsub();
  }, [hydrateUser]);

  const signInWithGoogle = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      googleProvider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, googleProvider);
      const p = await hydrateUser(cred.user);
      if (cred.user.email) {
        recordUsageLog(
          { uid: cred.user.uid, email: cred.user.email },
          'LOGIN_GOOGLE',
          `Login sebagai ${cred.user.displayName || cred.user.email}`,
          window.location.pathname
        );
      }
      return p;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login Google dibatalkan.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Login Google gagal atau diblokir browser. Coba izinkan pop-up.');
      }
      return null;
    } finally {
      setAuthBusy(false);
    }
  }, [hydrateUser]);

  const switchGoogleAccount = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOut(auth);
      setUser(null);
      setProfile(null);
      googleProvider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, googleProvider);
      const p = await hydrateUser(cred.user);
      if (cred.user.email) {
        recordUsageLog(
          { uid: cred.user.uid, email: cred.user.email },
          'SWITCH_ACCOUNT',
          `Ganti akun ke ${cred.user.email}`,
          window.location.pathname
        );
      }
      return p;
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Gagal berganti akun Google.');
      }
      return null;
    } finally {
      setAuthBusy(false);
    }
  }, [hydrateUser]);

  const signOutUser = useCallback(async () => {
    setAuthBusy(true);
    try {
      if (user?.email) {
        await recordUsageLog(
          { uid: user.uid, email: user.email },
          'LOGOUT',
          'Keluar dari akun',
          window.location.pathname
        );
      }
      await signOut(auth);
      setUser(null);
      setProfile(null);
      setAuthError(null);
    } finally {
      setAuthBusy(false);
    }
  }, [user]);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return null;
    return hydrateUser(auth.currentUser);
  }, [hydrateUser]);

  const setLocalProfilePatch = useCallback((patch: Partial<UserProfile>) => {
    setProfile((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const isAdmin = Boolean(
    user &&
      user.emailVerified &&
      (user.email === ADMIN_BOOTSTRAP_EMAIL || profile?.role === 'admin')
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        isAdmin,
        authBusy,
        authError,
        signInWithGoogle,
        switchGoogleAccount,
        signOutUser,
        refreshProfile,
        setLocalProfilePatch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside FirebaseProvider');
  }
  return ctx;
}

export function mapUiPlanToCloud(uiPlan: 'free' | 'pass3' | 'pass7' | 'monthly'): PlanId {
  if (uiPlan === 'pass3') return 'trip3';
  if (uiPlan === 'pass7') return 'trip7';
  if (uiPlan === 'monthly') return 'monthly';
  return 'free';
}

export function mapCloudPlanToUi(cloudPlan?: PlanId): 'free' | 'pass3' | 'pass7' | 'monthly' {
  if (cloudPlan === 'trip3') return 'pass3';
  if (cloudPlan === 'trip7') return 'pass7';
  if (cloudPlan === 'monthly') return 'monthly';
  return 'free';
}
