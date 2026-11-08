import { useCallback, useRef, useState } from 'react';
import { getItineraire } from '../api/itineraireApi';
import { normalizeItineraire } from '../services/itineraireService';

/**
 * Hook de calcul d'itinéraire vers une parcelle.
 *
 * Gère le cycle : inactif → géolocalisation (optionnelle) → calcul →
 * succès / aucune route / erreur. Chaque appel annule la requête HTTP en
 * cours pour éviter les réponses hors d'ordre quand l'utilisateur change
 * de départ ou de mode de déplacement.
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
  const [locationError, setLocationError] = useState(null);
  const controllerRef = useRef(null);

  const reset = useCallback(() => {
    if (controllerRef.current) {
      controllerRef.current.abort();
      controllerRef.current = null;
    }
    setStatus('idle');
    setData(null);
    setError(null);
    setLocationError(null);
  }, []);

  const compute = useCallback(
    async ({ from, mode: requestedMode }) => {
      if (!parcelle) return;
      reset();

      setStatus('loading');

      try {
        const raw = await getItineraire({
          from: `${from[0]},${from[1]}`,
          parcelle,
          mode: requestedMode,
          signal: controllerRef.current.signal,
        });
        setData(normalizeItineraire(raw, from));
        setStatus(raw.found ? 'success' : 'fallback');
        setError(null);
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (err.status === 503) {
          setError(
            'Le service d\'itinéraire n\'est pas configuré côté serveur.'
          );
        } else if (err.status === 502 || err.message?.includes('injoignable')) {
          setError('Le service de routage est indisponible.');
        } else {
          setError(
            err.message || "Impossible de calculer l'itinéraire."
          );
        }
        setStatus('error');
      } finally {
        if (controllerRef.current) controllerRef.current = null;
      }
    },
    [parcelle, reset]
  );

  /**
   * Lance le calcul depuis un point de départ donné.
   */
  const start = useCallback(
    (from, requestedMode = mode) => {
      compute({ from, mode: requestedMode });
    },
    [compute, mode]
  );

  /**
   * Demande la géolocalisation, puis calcule l'itinéraire depuis la
   * position obtenue. En cas de refus, passe en statut 'locating' avec
   * locationError renseigné pour que l'UI invite à cliquer sur la carte.
   */
  const requestLocation = useCallback(() => {
    reset();
    if (!navigator || !navigator.geolocation) {
      setLocationError('unavailable');
      setStatus('idle');
      return;
    }

    setStatus('locating');
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const from = [
          position.coords.latitude,
          position.coords.longitude,
        ];
        compute({ from, mode });
      },
      (err) => {
        setLocationError(
          err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable'
        );
        setStatus('idle');
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  }, [compute, mode, reset]);

  return {
    status,
    data,
    error,
    locationError,
    start,
    requestLocation,
    reset,
  };
};

export default useItineraire;
