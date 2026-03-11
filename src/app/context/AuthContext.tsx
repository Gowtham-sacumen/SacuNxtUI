import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

interface AuthContextType {
  tenantId: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (tenantId: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'sacunxt_auth';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Check for stored tenantId on mount (but don't require auth)
  useEffect(() => {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    if (stored) {
      try {
        const { tenantId: storedTenantId } = JSON.parse(stored);
        setTenantId(storedTenantId);
      } catch {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (tenantId: string, password: string): Promise<boolean> => {
    // Accept any tenant ID and password - no authentication
    if (!tenantId.trim() || !password.trim()) {
      return false;
    }

    // Store in localStorage
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({
      tenantId: tenantId.trim(),
      timestamp: Date.now()
    }));

    setTenantId(tenantId.trim());
    return true;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setTenantId(null);
  }, []);

  return (
    <AuthContext.Provider value={{
      tenantId,
      isAuthenticated: !!tenantId,
      isLoading,
      login,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
