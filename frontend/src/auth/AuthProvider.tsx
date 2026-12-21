import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type { ReactElement, ReactNode } from 'react';

import { configureAuth, createApiClient, publicApi } from '@/api/client';
import { QueryProvider } from '@/api/QueryProvider';
import { AuthContext } from '@/auth/auth-context';
import { AuthApi } from '@/auth/auth.api';
import { Permission } from '@/auth/permissions';
import {
  clearSession,
  readSession,
  saveSession,
  SESSION_STORAGE_KEY,
} from '@/auth/session';
import type { Session } from '@/auth/session';
import { SessionStatus } from '@/auth/SessionStatus';
import { useSessionUser } from '@/auth/useSessionUser';

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}): ReactElement {
  const [session, setSession] = useState(readSession);
  const [sessionGeneration, setSessionGeneration] = useState(0);
  const sessionRef = useRef(session);
  const revisionRef = useRef(0);

  const updateSession = useCallback((next: Session | null) => {
    if (next?.jwt === sessionRef.current?.jwt) return;
    sessionRef.current = next;
    revisionRef.current += 1;
    setSession(next);
    setSessionGeneration((previous) => previous + 1);
  }, []);

  const syncSession = useCallback(() => {
    const next = readSession();
    updateSession(next);
    return next;
  }, [updateSession]);

  const logout = useCallback((): void => {
    clearSession();
    revisionRef.current += 1;
    updateSession(null);
  }, [updateSession]);

  const handleUnauthorized = useCallback(
    (jwt: string): void => {
      if (syncSession()?.jwt === jwt) {
        logout();
      }
    },
    [syncSession, logout],
  );

  // Each provider owns its API client and session callbacks.
  const [api] = useState(createApiClient);
  const [authApi] = useState(() => new AuthApi(publicApi));
  const { user, isError, refreshSession } = useSessionUser(
    api,
    session?.user.id,
    sessionGeneration,
  );

  useLayoutEffect(
    () => configureAuth(api, syncSession, handleUnauthorized),
    [api, syncSession, handleUnauthorized],
  );

  useEffect(() => {
    const onStorage = (event: StorageEvent): void => {
      if (
        event.storageArea === localStorage &&
        (event.key === SESSION_STORAGE_KEY || event.key === null)
      ) {
        syncSession();
      }
    };
    const onFocus = (): void => {
      if (syncSession()?.jwt === session?.jwt) void refreshSession();
    };
    const onVisible = (): void => {
      if (document.visibilityState === 'visible') onFocus();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisible);
    return (): void => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [syncSession, session, refreshSession]);

  useEffect(() => {
    if (!session) return;
    const remaining = session.expiresAt - Date.now();
    const timer = setTimeout(syncSession, remaining);
    return (): void => clearTimeout(timer);
  }, [session, syncSession]);

  async function login(email: string, password: string): Promise<void> {
    syncSession();
    const revision = revisionRef.current;
    const jwt = await authApi.login(email, password);
    syncSession();
    if (revisionRef.current !== revision) {
      throw new Error('Your session changed. Please try again.');
    }
    updateSession(saveSession(jwt));
  }

  const hasPermission = useCallback(
    (permission: Permission): boolean =>
      user?.permissions.includes(permission) ?? false,
    [user],
  );

  if (session && !user) {
    return (
      <SessionStatus
        isError={isError}
        onRetry={refreshSession}
        onLogout={logout}
      />
    );
  }

  const cacheKey = JSON.stringify([
    sessionGeneration,
    user?.role,
    Object.values(Permission).filter(hasPermission),
  ]);

  return (
    <AuthContext.Provider
      value={{
        status: session ? 'authenticated' : 'unauthenticated',
        user,
        hasPermission,
        refreshSession,
        api,
        login,
        logout,
      }}
    >
      <QueryProvider key={cacheKey}>{children}</QueryProvider>
    </AuthContext.Provider>
  );
}
