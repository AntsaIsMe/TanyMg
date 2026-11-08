import { useEffect, useState } from 'react';
import { getVenteDetail } from '../api/venteApi';

export function useVenteDetail(numeroVente, idInvalid) {
  const [vente, setVente] = useState(null);
  const [loading, setLoading] = useState(!idInvalid);
  const [error, setError] = useState(
    idInvalid ? 'Identifiant de dossier invalide.' : ''
  );

  useEffect(() => {
    if (idInvalid) return undefined;

    let active = true;
    const controller = new AbortController();

    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getVenteDetail(numeroVente, {
          signal: controller.signal,
        });
        if (active) setVente(data);
      } catch (loadError) {
        if (active && loadError.name !== 'AbortError') {
          setError(loadError.message || 'Dossier introuvable.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [numeroVente, idInvalid]);

  return { vente, setVente, loading, error };
}
