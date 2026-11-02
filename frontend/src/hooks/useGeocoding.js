import { useCallback, useRef, useState } from 'react';
import {
  listPlaceSuggestions,
  searchPlace,
} from '../services/geocodeService';

/**
 * Hook to handle geocoding requests via the project backend.
 *
 * @returns {Object} An object containing the search functions and state.
 * @returns {Function} returns.search - Async function to search for one place.
 * @returns {Function} returns.getSuggestions - Async function to fetch local suggestions.
 * @returns {boolean} returns.loading - Loading state of the request.
 * @returns {boolean} returns.suggestionsLoading - Loading state specifically for suggestions.
 * @returns {string|null} returns.error - Error message if request fails.
 */
export const useGeocoding = () => {
  const [loading, setLoading] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [error, setError] = useState(null);
  const suggestionsRequest = useRef(0);

  /**
   * Searches for a place and returns the normalized result.
   *
   * @param {string} query - The location name or address to search for.
   * @returns {Promise<Object|null>} Promise resolving to a place or null if not found.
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

      return place;
    } catch (err) {
      if (err.name === 'AbortError') return null;
      setError('Le service de géocodage est indisponible');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Fetches local suggestions via the backend.
   *
   * @param {string} query - The partial location name to search for.
   * @param {Object} [options]
   * @param {number} [options.limit] - Maximum number of suggestions.
   * @param {AbortSignal} [options.signal] - Cancels the request.
   * @returns {Promise<Array<Object>>} Promise resolving to a list of suggestions.
   */
  const getSuggestions = useCallback(async (query, { limit, signal } = {}) => {
    if (!query) return [];

    const requestId = suggestionsRequest.current + 1;
    suggestionsRequest.current = requestId;
    setSuggestionsLoading(true);
    setError(null);

    try {
      return await listPlaceSuggestions(query, { limit, signal });
    } catch (err) {
      if (err.name === 'AbortError') return [];
      return [];
    } finally {
      if (suggestionsRequest.current === requestId) {
        setSuggestionsLoading(false);
      }
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    search,
    getSuggestions,
    clearError,
    loading,
    suggestionsLoading,
    error,
  };
};
