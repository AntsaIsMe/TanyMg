import { useEffect, useState } from 'react';
import { getCompteById } from '../api/authApi';
import { listVenteGeometres } from '../api/venteApi';

export function useVenteComplements({ vente, isAdmin }) {
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [geometres, setGeometres] = useState([]);

  const numeroCompte = vente?.vendeur?.numero_compte ?? null;

  useEffect(() => {
    if (!isAdmin || !numeroCompte) return undefined;

    let active = true;

    const loadProfile = async () => {
      setProfileLoading(true);
      try {
        const data = await getCompteById(numeroCompte);
        if (active) setProfile(data);
      } catch {
        if (active) setProfile(null);
      } finally {
        if (active) setProfileLoading(false);
      }
    };

    loadProfile();
    return () => {
      active = false;
    };
  }, [isAdmin, numeroCompte]);

  useEffect(() => {
    if (!isAdmin) return undefined;

    let active = true;
    const loadGeometres = async () => {
      try {
        const data = await listVenteGeometres();
        if (active) setGeometres(data);
      } catch {
        if (active) setGeometres([]);
      }
    };

    loadGeometres();
    return () => {
      active = false;
    };
  }, [isAdmin]);

  return { profile, profileLoading, geometres };
}
