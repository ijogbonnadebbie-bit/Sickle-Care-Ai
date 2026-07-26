import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { normalizeEmail, sanitizeText, validatePassword, createSafeErrorMessage } from '../lib/security';
import { UserProfile, Role, Genotype, BloodGroup } from '../types';

interface SignUpMetadata {
  name: string;
  role: Role;
  genotype: Genotype;
  bloodGroup?: BloodGroup;
  location?: string;
  primaryHospital?: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isConfigured: boolean;
  authError: string | null;
  signUp: (email: string, password: string, metadata: SignUpMetadata) => Promise<{ success: boolean; error?: string }>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      // Check local storage for simulated session
      const savedSimUser = localStorage.getItem('sicklecare_supabase_sim_user');
      if (savedSimUser) {
        try {
          setUser(JSON.parse(savedSimUser));
        } catch {
          // ignore
        }
      }
      setLoading(false);
      return;
    }

    // Get current session
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        console.error('Error fetching Supabase session:', error.message);
      }
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen to Auth State Changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const clearError = () => setAuthError(null);

  const signUp = async (
    email: string,
    password: string,
    metadata: SignUpMetadata
  ): Promise<{ success: boolean; error?: string }> => {
    setAuthError(null);
    const normalizedEmail = normalizeEmail(email);
    const safeName = sanitizeText(metadata.name);
    const passwordCheck = validatePassword(password);

    if (!safeName || !normalizedEmail || !passwordCheck.valid) {
      const message = !safeName
        ? 'Please provide your full name.'
        : !normalizedEmail
          ? 'Please provide a valid email address.'
          : passwordCheck.reasons.join(' ');
      setAuthError(message);
      return { success: false, error: message };
    }

    if (!isSupabaseConfigured || !supabase) {
      // Simulated Supabase Auth when keys are waiting to be configured
      const simUser: User = {
        id: `supa-user-${Date.now()}`,
        app_metadata: { provider: 'email' },
        user_metadata: {
          name: safeName,
          role: metadata.role,
          genotype: metadata.genotype,
          blood_group: metadata.bloodGroup || 'O+',
          location: metadata.location || 'Lagos, Nigeria',
          primary_hospital: metadata.primaryHospital || 'Lagos University Teaching Hospital (LUTH)',
        },
        aud: 'authenticated',
        created_at: new Date().toISOString(),
        email: normalizedEmail,
      } as unknown as User;

      setUser(simUser);
      localStorage.setItem('sicklecare_supabase_sim_user', JSON.stringify(simUser));
      return { success: true };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: {
            name: safeName,
            role: metadata.role,
            genotype: metadata.genotype,
            blood_group: metadata.bloodGroup || 'O+',
            location: metadata.location || 'Lagos, Nigeria',
            primary_hospital: metadata.primaryHospital || 'Lagos University Teaching Hospital (LUTH)',
          },
        },
      });

      if (error) {
        const safeMessage = createSafeErrorMessage(error.message);
        setAuthError(safeMessage);
        return { success: false, error: safeMessage };
      }

      if (data.user) {
        // Direct client sync to Supabase public.profiles and public.patients
        try {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            email: normalizedEmail,
            name: safeName,
            role: metadata.role,
            genotype: metadata.genotype,
            blood_group: metadata.bloodGroup || 'O+',
            location: metadata.location || 'Lagos, Nigeria',
            primary_hospital: metadata.primaryHospital || 'Lagos University Teaching Hospital (LUTH)',
            updated_at: new Date().toISOString(),
          });

          if (metadata.role === 'patient') {
            await supabase.from('patients').upsert({
              id: data.user.id,
              user_id: data.user.id,
              name: safeName,
              genotype: metadata.genotype,
              blood_group: metadata.bloodGroup || 'O+',
              location: metadata.location || 'Lagos, Nigeria',
              primary_hospital: metadata.primaryHospital || 'Lagos University Teaching Hospital (LUTH)',
              created_at: new Date().toISOString(),
            });
          }
        } catch (dbErr) {
          console.warn('Client-side table sync warning:', dbErr);
        }
      }

      setUser(data.user);
      setSession(data.session);
      return { success: true };
    } catch (err: any) {
      const msg = createSafeErrorMessage(err?.message || 'An error occurred during registration');
      setAuthError(msg);
      return { success: false, error: msg };
    }
  };

  const signIn = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    setAuthError(null);
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail || password.length < 8) {
      const message = !normalizedEmail ? 'Please provide a valid email address.' : 'Password must be at least 8 characters.';
      setAuthError(message);
      return { success: false, error: message };
    }

    if (!isSupabaseConfigured || !supabase) {
      // Simulated Sign In
      const simUser: User = {
        id: `supa-user-${Date.now()}`,
        app_metadata: { provider: 'email' },
        user_metadata: {
          name: email.split('@')[0].toUpperCase() + ' (Warrior)',
          role: 'patient',
          genotype: 'SS',
          blood_group: 'O+',
          location: 'Lagos, Nigeria',
          primary_hospital: 'Lagos University Teaching Hospital (LUTH)',
        },
        aud: 'authenticated',
        created_at: new Date().toISOString(),
        email: normalizedEmail,
      } as unknown as User;

      setUser(simUser);
      localStorage.setItem('sicklecare_supabase_sim_user', JSON.stringify(simUser));
      return { success: true };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (error) {
        const safeMessage = createSafeErrorMessage(error.message);
        setAuthError(safeMessage);
        return { success: false, error: safeMessage };
      }

      setUser(data.user);
      setSession(data.session);
      return { success: true };
    } catch (err: any) {
      const msg = createSafeErrorMessage(err?.message || 'Failed to sign in to Supabase');
      setAuthError(msg);
      return { success: false, error: msg };
    }
  };

  const signOut = async () => {
    setAuthError(null);

    try {
      if (isSupabaseConfigured && supabase) {
        await supabase.auth.signOut();
      }
    } catch (err: any) {
      console.warn('Sign-out warning:', err?.message || err);
    } finally {
      localStorage.removeItem('sicklecare_supabase_sim_user');
      setUser(null);
      setSession(null);
      window.dispatchEvent(new Event('sicklecare:clear-session'));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isConfigured: isSupabaseConfigured,
        authError,
        signUp,
        signIn,
        signOut,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
