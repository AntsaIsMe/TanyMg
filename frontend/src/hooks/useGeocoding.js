import { useState, useCallback } from 'react';

/**
 * Hook to handle geocoding requests using the Nominatim API.
 *
 * @returns {Object} An object containing the search functions and state.
 * @returns {Function} returns.search - Async function to search for coordinates.
 * @returns {Function} returns.getSuggestions - Async function to fetch multiple suggestions.
 * @returns {boolean} returns.loading - Loading state of the request.
 * @returns {boolean} returns.suggestionsLoading - Loading state specifically for suggestions.
 * @returns {string|null} returns.error - Error message if request fails.
 */
export const useGeocoding = () => {
  const [loading, setLoading] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Proxy URL to bypass CORS issues when developing locally.
   * In production, this should be replaced by a real backend proxy.
   */
  const PROXY_URL = 'https://corsproxy.io/?';
  const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org/search';

  /**
   * Searches for a location and returns its coordinates.
   *
   * @param {string} query - The location name or address to search for.
   * @returns {Promise<number[]|null>} Promise resolving to [lat, lon] or null if not found.
   */
  const search = useCallback(async (query) => {
    if (!query) return null;

    setLoading(true);
    setError(null);
    try {
      const url = `${NOMINATIM_BASE}?format=json&q=${encodeURIComponent(query)}&limit=1`;
      const response = await fetch(`${PROXY_URL}${encodeURIComponent(url)}`, {
        headers: {
          'User-Agent': 'tany-mg-frontend',
        },
      });

      if (!response.ok) throw new Error('Le service de géocodage est indisponible');

      const data = await response.json();

      if (data.length === 0) {
        setError('Aucun lieu trouvé');
        return null;
      }

      const { lat, lon } = data[0];
      return [parseFloat(lat), parseFloat(lon)];
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Fetches multiple location suggestions constrained to Antananarivo.
   *
   * @param {string} query - The partial location name to search for.
   * @returns {Promise<Array<{display_name: string, coords: number[]}>|null>} Promise resolving to a list of suggestions.
   */
  const getSuggestions = useCallback(async (query) => {
    if (!query) return [];

    setSuggestionsLoading(true);
    setError(null);
    try {
      const needsCityConstraint = !query.toLowerCase().includes('antananarivo');
      const constrainedQuery = needsCityConstraint ? `${query} Antananarivo` : query;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 7000);

      const url = `${NOMINATIM_BASE}?format=json&q=${encodeURIComponent(constrainedQuery)}&limit=5`;
      const response = await fetch(`${PROXY_URL}${encodeURIComponent(url)}`, {
        headers: {
          'User-Agent': 'tany-mg-frontend',
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) return [];

      const data = await response.json();
      return data.map(item => ({
        display_name: item.display_name,
        coords: [parseFloat(item.lat), parseFloat(item.lon)]
      }));
    } catch (err) {
      if (err.name === 'AbortError') {
        setError('Hors connexion ou délai dépassé');
      }
      return [];
    } finally {
      setSuggestionsLoading(false);
    }
  }, []);

  return { search, getSuggestions, loading, suggestionsLoading, error };
};
