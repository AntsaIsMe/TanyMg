import { useState, useEffect } from 'react';
import { getParcelle } from '../services/parcelleService';

/**
 * Hook to fetch and manage the state of a single parcel.
 *
 * @param {string} id - The parcel identifier.
 * @returns {{ parcelle: Object|null, loading: boolean, error: string|null }}
 */
export function useParcelle(id) {
  const [parcelle, setParcelle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();

    const fetchParcelle = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getParcelle(id, controller.signal);
        setParcelle(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Une erreur est survenue lors de la récupération de la parcelle');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchParcelle();

    return () => controller.abort();
  }, [id]);

  return { parcelle, loading, error };
}
