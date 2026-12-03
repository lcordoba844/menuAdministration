import { jwtDecode } from 'jwt-decode';
import type * as z from 'zod';

import { throwApiError } from '@/api/api-error';
import { authPayloadSchema } from '@/auth/auth.schemas';

export interface Session {
  jwt: string;
  user: { id: string; role: AuthPayload['role'] };
  expiresAt: number;
}

type AuthPayload = z.infer<typeof authPayloadSchema>;

export const SESSION_STORAGE_KEY = 'menu-administration.jwt';

export function decodeSession(jwt: string | null): Session | null {
  if (!jwt) return null;

  try {
    const { userId, role, exp } = authPayloadSchema.parse(
      jwtDecode<unknown>(jwt),
    );
    if (!Number.isFinite(exp) || exp * 1000 <= Date.now()) return null;

    return { jwt, user: { id: userId, role }, expiresAt: exp * 1000 };
  } catch {
    return null;
  }
}

export function readSession(): Session | null {
  try {
    const jwt = localStorage.getItem(SESSION_STORAGE_KEY);
    const session = decodeSession(jwt);
    if (jwt && !session) localStorage.removeItem(SESSION_STORAGE_KEY);
    return session;
  } catch {
    return null;
  }
}

export function saveSession(jwt: string): Session {
  const next = decodeSession(jwt);
  if (!next)
    throwApiError(new Error('The server returned an invalid session.'));
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, jwt);
  } catch {
    throw new Error('Allow browser storage to sign in and keep your session.');
  }
  return next;
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Still clear in-memory authentication if browser storage becomes unavailable.
  }
}
