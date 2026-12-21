import type { AxiosInstance } from 'axios';
import { createContext, useContext } from 'react';

import type { SessionUser } from '@/auth/auth.schemas';
import type { Permission } from '@/auth/permissions';

export interface AuthContextValue {
  status: 'authenticated' | 'unauthenticated';
  user: SessionUser | null;
  hasPermission: (permission: Permission) => boolean;
  refreshSession: () => Promise<void>;
  api: AxiosInstance;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
