import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../config/firebase';
import { playerService } from './playerService';

const MESSAGES = {
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/invalid-email': 'Email address is not valid.',
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/wrong-password': 'Wrong email or password.',
  'auth/user-not-found': 'Wrong email or password.',
  'auth/too-many-requests': 'Too many attempts. Try again in a minute.',
  'auth/network-request-failed': 'No connection. Check your network and try again.',
  'auth/weak-password': 'Password is too weak.'
};

export const authErrorMessage = (error) => MESSAGES[error?.code] || error?.message || 'Something went wrong.';

const ensureConfigured = () => {
  if (!isFirebaseConfigured) throw new Error('Firebase is not configured. Add VITE_FIREBASE_* variables to .env.local.');
};

export const serializeUser = (user) =>
  user
    ? {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || user.email?.split('@')[0] || 'Racer',
        createdAt: user.metadata?.creationTime || null,
        lastLoginAt: user.metadata?.lastSignInTime || null
      }
    : null;

export const authService = {
  async signup({ email, password, displayName }) {
    ensureConfigured();
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(user, { displayName });
    await playerService.ensureProfile({ uid: user.uid, email: user.email, displayName });
    return serializeUser({ ...user, displayName });
  },
  async login({ email, password }) {
    ensureConfigured();
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    await playerService.ensureProfile(serializeUser(user));
    return serializeUser(user);
  },
  logout() {
    if (!auth) return Promise.resolve();
    return signOut(auth);
  },
  onChange(callback) {
    if (!auth) {
      callback(null);
      return () => {};
    }
    return onAuthStateChanged(auth, (user) => callback(serializeUser(user)));
  }
};
