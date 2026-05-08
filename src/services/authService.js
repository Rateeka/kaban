// src/services/authService.js
// All Firebase Authentication operations live here.
// Components never import from 'firebase/auth' directly.

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, googleProvider, db } from './firebase';

/**
 * Register a new user with email + password.
 * Creates a Firestore user document on success.
 */
export async function registerUser(name, email, password) {
  const { user } = await createUserWithEmailAndPassword(auth, email, password);

  // Set display name on the Firebase Auth profile
  await updateProfile(user, { displayName: name });

  // Create user profile in Firestore
  const userProfile = {
    uid: user.uid,
    name,
    email,
    role: 'member',
    createdAt: serverTimestamp(),
    teams: [],
  };

  await setDoc(doc(db, 'users', user.uid), userProfile);

  return { user, profile: userProfile };
}

/**
 * Sign in existing user.
 */
export async function loginUser(email, password) {
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  return user;
}

/**
 * Sign in with Google.
 */
export async function loginWithGoogle() {
  const { user } = await signInWithPopup(auth, googleProvider);
  
  // Check if profile exists, if not, create it
  const profileSnap = await getDoc(doc(db, 'users', user.uid));
  let userProfile;
  if (!profileSnap.exists()) {
    userProfile = {
      uid: user.uid,
      name: user.displayName || 'Google User',
      email: user.email,
      role: 'member',
      createdAt: serverTimestamp(),
      teams: [],
    };
    await setDoc(doc(db, 'users', user.uid), userProfile);
  } else {
    userProfile = { id: profileSnap.id, ...profileSnap.data() };
  }
  
  return { user, profile: userProfile };
}

/**
 * Sign in with Google (Redirect).
 */
export async function loginWithGoogleRedirect() {
  await signInWithRedirect(auth, googleProvider);
}

/**
 * Handle redirect result.
 */
export async function handleAuthRedirectResult() {
  const result = await getRedirectResult(auth);
  if (!result) return null;

  const { user } = result;
  
  // Check if profile exists, if not, create it
  const profileSnap = await getDoc(doc(db, 'users', user.uid));
  let userProfile;
  if (!profileSnap.exists()) {
    userProfile = {
      uid: user.uid,
      name: user.displayName || 'Google User',
      email: user.email,
      role: 'member',
      createdAt: serverTimestamp(),
      teams: [],
    };
    await setDoc(doc(db, 'users', user.uid), userProfile);
  } else {
    userProfile = { id: profileSnap.id, ...profileSnap.data() };
  }
  
  return { user, profile: userProfile };
}

/**
 * Sign out current user.
 */
export async function logoutUser() {
  await signOut(auth);
}

/**
 * Send password reset email.
 */
export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email);
}

/**
 * Fetch full user profile from Firestore.
 */
export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

/**
 * Subscribe to auth state changes.
 * Returns the unsubscribe function.
 */
export function subscribeToAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}