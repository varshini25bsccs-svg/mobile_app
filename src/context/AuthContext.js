import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  getStoredSession,
  clearSession,
  registerStaff,
  loginStaff,
  updateStaffProfile,
  changeStaffPassword,
  registerPatient,
  loginPatient,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const session = await getStoredSession();
      if (mounted) {
        setUser(session);
        setInitializing(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const signUpStaff = async (payload) => {
    const newUser = await registerStaff(payload);
    setUser(newUser);
    return newUser;
  };

  const signInStaff = async (payload) => {
    const loggedIn = await loginStaff(payload);
    setUser(loggedIn);
    return loggedIn;
  };

  const signUpPatient = async (payload) => {
    const newPatient = await registerPatient(payload);
    setUser(newPatient);
    return newPatient;
  };

  const signInPatient = async (payload) => {
    const loggedIn = await loginPatient(payload);
    setUser(loggedIn);
    return loggedIn;
  };

  const signOut = async () => {
    await clearSession();
    setUser(null);
  };

  const updateProfile = async ({ fullName, phone }) => {
    if (!user) return null;
    const updated = await updateStaffProfile({
      id: user.id,
      fullName,
      phone,
    });
    setUser(updated);
    return updated;
  };

  const updatePassword = async ({ currentPassword, newPassword }) => {
    if (!user) return false;
    return changeStaffPassword({
      id: user.id,
      currentPassword,
      newPassword,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        initializing,
        isAuthenticated: Boolean(user),
        isPatient: user?.accountType === 'patient',
        isStaff: user?.accountType === 'staff',
        signUpStaff,
        signInStaff,
        signUpPatient,
        signInPatient,
        signOut,
        updateProfile,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
