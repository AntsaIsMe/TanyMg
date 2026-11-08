import { useCallback, useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/authApi';
import { AuthContext } from './authContext';
import { clearSession, readSession, writeSession } from './authStorage';

function isInvalidToken(error) {
  return error?.status === 401 || error?.status === 403;
}

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);
  const [loading, setLoading] = useState(() => Boolean(readSession()));

  useEffect(() => {
    const stored = readSession();

    if (!stored) return undefined;

    let active = true;

    authApi
      .getMe(stored.token)
      .then((compte) => {
        if (!active) return;
        const next = { token: stored.token, compte };
        writeSession(next);
        setSession(next);
      })
      .catch((error) => {
        if (!active || !isInvalidToken(error)) return;
        clearSession();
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

    writeSession(next);
    setSession(next);
    setLoading(false);

    return compte;
  }, []);

  const signOut = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  const setCompte = useCallback((compte) => {
    setSession((current) => {
      if (!current) return current;
      const next = { ...current, compte };
      writeSession(next);
      return next;
    });
  }, []);

  const refreshCompte = useCallback(async () => {
    const stored = readSession();
    if (!stored) return null;

    const compte = await authApi.getMe(stored.token);
    setCompte(compte);
    return compte;
  }, [setCompte]);

  const value = useMemo(
    () => ({
      compte: session?.compte ?? null,
      token: session?.token ?? null,
      loading,
      signIn,
      signOut,
      setCompte,
      refreshCompte,
    }),
    [session, loading, signIn, signOut, setCompte, refreshCompte]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
