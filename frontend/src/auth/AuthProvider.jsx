import { useCallback, useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/authApi';
import { AuthContext } from './authContext';

const STORAGE_KEY = 'tany.session';

function readStoredSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    return parsed?.token ? parsed : null;
  } catch {
    return null;
  }
}

function writeStoredSession(session) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Stockage indisponible : la session reste en mémoire.
  }
}

function clearStoredSession() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Rien à nettoyer si le stockage est indisponible.
  }
}

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession);
  const [loading, setLoading] = useState(() => Boolean(readStoredSession()));

  useEffect(() => {
    const stored = readStoredSession();

    if (!stored) return undefined;

    let active = true;

    authApi
      .getMe(stored.token)
      .then((compte) => {
        if (!active) return;
        const next = { token: stored.token, compte };
        writeStoredSession(next);
        setSession(next);
      })
      .catch(() => {
        if (!active) return;
        clearStoredSession();
        setSession(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async ({ numero, password }) => {
    const { token, compte } = await authApi.login({ numero, password });
    const next = { token, compte };

    writeStoredSession(next);
    setSession(next);
    setLoading(false);

    return compte;
  }, []);

  const signOut = useCallback(() => {
    clearStoredSession();
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({
      compte: session?.compte ?? null,
      token: session?.token ?? null,
      loading,
      signIn,
      signOut,
    }),
    [session, loading, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
