import { useCallback, useState } from 'react';
import {
  listPlaceSuggestions,
  searchPlace,
} from '../services/geocodeService';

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
      const place = await searchPlace(query);
      if (!place) {
        setError('Aucun lieu trouvé');
        return null;
      }

      return place.coords;
    } catch (err) {
      if (err.name === 'AbortError') return null;
      setError('Le service de géocodage est indisponible');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Fetches multiple location suggestions via the backend.
   *
   * @param {string} query - The partial location name to search for.
   * @returns {Promise<Array<{display_name: string, coords: number[]}>>} Promise resolving to a list of suggestions.
   */
  const getSuggestions = useCallback(async (query) => {
    if (!query) return [];

    setSuggestionsLoading(true);
    setError(null);

    try {
      return await listPlaceSuggestions(query);
    } catch (err) {
      if (err.name === 'AbortError') return [];
      return [];
    } finally {
      setSuggestionsLoading(false);
    }
  }, []);

  return { search, getSuggestions, loading, suggestionsLoading, error };
};
