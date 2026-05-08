// src/context/AuthContext.jsx
// Provides the current user and auth operations to the entire app.

import { createContext, useContext, useEffect, useState } from 'react';
import { subscribeToAuthState, getUserProfile, logoutUser } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState(async (firebaseUser) => {
      // Set user immediately
      setCurrentUser(firebaseUser);

      if (firebaseUser) {
        // If we don't have a profile yet, try to fetch it
        // but don't let it block the loading state of the app
        // if it's already in the process of being set by a login/signup action
        try {
          const profile = await getUserProfile(firebaseUser.uid);
          setUserProfile(prev => prev || profile);
        } catch (err) {
          console.error("Error fetching user profile in listener:", err);
        }
      } else {
        setUserProfile(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  async function logout() {
    await logoutUser();
    setCurrentUser(null);
    setUserProfile(null);
  }

  const value = {
    currentUser,
    userProfile,
    setUserProfile,
    loading,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}