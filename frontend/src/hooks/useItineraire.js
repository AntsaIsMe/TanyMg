import { useCallback, useRef, useState } from 'react';
import { getItineraire } from '../api/itineraireApi';
import { normalizeItineraire } from '../services/itineraireService';

/**
 * Hook de calcul d'itinéraire vers une parcelle.
 *
 * Gère le cycle : inactif → calcul → succès / aucune route / erreur.
 * Chaque appel annule la requête HTTP en cours pour éviter les réponses
 * hors d'ordre quand l'utilisateur change de départ ou de mode.
 *
 * La géolocalisation n'est pas gérée ici : l'appelant fournit le point de
 * départ (position GPS ou clic sur la carte) via `start`.
 *
 * @param {Object} props
 * @param {string} props.parcelle - numéro de la parcelle de destination
 * @param {string} [props.mode='driving'] - 'driving' | 'foot'
 * @returns {Object}
 */
export const useItineraire = ({ parcelle, mode = 'driving' } = {}) => {
  const [status, setStatus] = useState('idle');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const controllerRef = useRef(null);

  const reset = useCallback(() => {
    if (controllerRef.current) {
      controllerRef.current.abort();
      controllerRef.current = null;
    }
    setStatus('idle');
    setData(null);
    setError(null);
  }, []);

  const start = useCallback(
    async (from, requestedMode = mode) => {
      if (!parcelle || !from) return;

      // Annule la requête précédente avant d'en créer une nouvelle.
      if (controllerRef.current) {
        controllerRef.current.abort();
      }
      const controller = new AbortController();
      controllerRef.current = controller;

      setStatus('loading');
      setError(null);

      try {
        const raw = await getItineraire({
          from: `${from[0]},${from[1]}`,
          parcelle,
          mode: requestedMode,
          signal: controller.signal,
        });
        setData(normalizeItineraire(raw, from));
        setStatus(raw.found ? 'success' : 'fallback');
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (err.status === 503) {
          setError("Le service d'itinéraire n'est pas configuré côté serveur.");
        } else if (err.status === 502) {
          setError('Le service de routage est indisponible.');
        } else {
          setError(err.message || "Impossible de calculer l'itinéraire.");
        }
        setStatus('error');
      } finally {
        if (controllerRef.current === controller) {
          controllerRef.current = null;
        }
      }
    },
    [parcelle, mode]
  );

  return {
    status,
    data,
    error,
    start,
    reset,
  };
};

export default useItineraire;
