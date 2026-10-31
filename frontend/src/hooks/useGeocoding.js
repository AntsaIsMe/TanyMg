import { useState, useCallback } from 'react';

/**
 * Hook to handle geocoding requests via the project backend.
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

  const API_BASE = '/api/geocode';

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
      const response = await fetch(`${API_BASE}/search?q=${encodeURIComponent(query)}`);

      if (!response.ok) throw new Error('Le service de géocodage est indisponible');

      const data = await response.json();
      if (!data || data.length === 0) {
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
   * Fetches multiple location suggestions via the backend.
   *
   * @param {string} query - The partial location name to search for.
   * @returns {Promise<Array<{display_name: string, coords: number[]}>|null>} Promise resolving to a list of suggestions.
   */
  const getSuggestions = useCallback(async (query) => {
    if (!query) return [];

    setSuggestionsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/suggestions?q=${encodeURIComponent(query)}`);

      if (!response.ok) return [];

      const data = await response.json();
      return data.map(item => ({
        display_name: item.display_name,
        coords: [parseFloat(item.lat), parseFloat(item.lon)]
      }));
    } catch {
      return [];
    } finally {
      setSuggestionsLoading(false);
    }
  }, []);

  return { search, getSuggestions, loading, suggestionsLoading, error };
};
