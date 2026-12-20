import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { businessService } from '@/services/business.service';
import { Business } from '@/types/database';

const ACTIVE_BIZ_KEY = 'bizora_active_business_id';

interface BusinessContextValue {
  businesses: Business[];
  activeBusiness: Business | null;
  loading: boolean;
  setActiveBusinessId: (id: string) => void;
  refreshBusinesses: (selectId?: string) => Promise<void>;
}

const BusinessContext = createContext<BusinessContextValue | undefined>(undefined);

export function BusinessProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [activeId, setActiveId] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(ACTIVE_BIZ_KEY);
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  const setActiveBusinessId = useCallback((id: string) => {
    setActiveId(id);
    try {
      sessionStorage.setItem(ACTIVE_BIZ_KEY, id);
    } catch {
      // ignore storage errors
    }
  }, []);

  const refreshBusinesses = useCallback(
    async (selectId?: string) => {
      if (!user) {
        setBusinesses([]);
        setActiveId(null);
        return;
      }
      setLoading(true);
      try {
        const list = await businessService.listByOwner(user.id);
        setBusinesses(list);
        if (selectId && list.some((b) => b.id === selectId)) {
          setActiveBusinessId(selectId);
        } else if (list.length > 0) {
          setActiveId((prev) => {
            if (prev && list.some((b) => b.id === prev)) return prev;
            const first = list[0].id;
            try {
              sessionStorage.setItem(ACTIVE_BIZ_KEY, first);
            } catch {
              // ignore
            }
            return first;
          });
        } else {
          setActiveId(null);
        }
      } finally {
        setLoading(false);
      }
    },
    [user, setActiveBusinessId]
  );

  useEffect(() => {
    refreshBusinesses();
  }, [refreshBusinesses]);

  const activeBusiness = businesses.find((b) => b.id === activeId) ?? businesses[0] ?? null;

  return (
    <BusinessContext.Provider
      value={{ businesses, activeBusiness, loading, setActiveBusinessId, refreshBusinesses }}
    >
      {children}
    </BusinessContext.Provider>
  );
}

export function useBusiness(): BusinessContextValue {
  const ctx = useContext(BusinessContext);
  if (!ctx) throw new Error('useBusiness must be used within BusinessProvider');
  return ctx;
}
