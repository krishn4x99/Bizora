import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { authService } from '@/services/auth.service';
import { AccountEntitlement, Profile } from '@/types/database';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  entitlement: AccountEntitlement | null;
  loading: boolean;
  refreshAccount: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [entitlement, setEntitlement] = useState<AccountEntitlement | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAccountData = useCallback(async (userId: string) => {
    try {
      const [p, e] = await Promise.all([
        authService.getProfile(userId),
        authService.getEntitlement(userId),
      ]);
      setProfile(p);
      setEntitlement(e);
    } catch {
      // Errors handled gracefully when profile not yet provisioned
    }
  }, []);

  const refreshAccount = useCallback(async () => {
    if (!user) return;
    await loadAccountData(user.id);
  }, [user, loadAccountData]);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(async ({ data: { session: initialSession } }) => {
      if (!mounted) return;
      setSession(initialSession);
      setUser(initialSession?.user ?? null);
      if (initialSession?.user) {
        await loadAccountData(initialSession.user.id);
      }
      if (mounted) setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        await loadAccountData(nextSession.user.id);
      } else {
        setProfile(null);
        setEntitlement(null);
      }
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadAccountData]);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
    setEntitlement(null);
  }, []);

  return (
    <AuthContext.Provider value={{ session, user, profile, entitlement, loading, refreshAccount, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
