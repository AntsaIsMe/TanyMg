import { useState } from 'react';

/**
 * Hook to handle geocoding requests using the Nominatim API.
 *
 * @returns {Object} An object containing the search functions and state.
 * @returns {Function} returns.search - Async function to search for coordinates.
 * @returns {Function} returns.getSuggestions - Async function to fetch multiple suggestions.
 * @returns {boolean} returns.loading - Loading state of the request.
 * @returns {string|null} returns.error - Error message if request fails.
 */
export const useGeocoding = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Searches for a location and returns its coordinates.
   *
   * @param {string} query - The location name or address to search for.
   * @returns {Promise<number[]|null>} Promise resolving to [lat, lon] or null if not found.
   */
  const search = async (query) => {
    if (!query) return null;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
        {
          headers: {
            'User-Agent': 'tany-mg-frontend',
          },
        }
      );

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
  };

  /**
   * Fetches multiple location suggestions constrained to Antananarivo.
   *
   * @param {string} query - The partial location name to search for.
   * @returns {Promise<Array<{display_name: string, coords: number[]}>|null>} Promise resolving to a list of suggestions.
   */
  const getSuggestions = async (query) => {
    if (!query) return [];

    setLoading(true);
    setError(null);
    try {
      // Constraint: append 'Antananarivo' to limit results to the city
      const constrainedQuery = `${query} Antananarivo`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 7000);

      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(constrainedQuery)}&limit=5`,
        {
          headers: {
            'User-Agent': 'tany-mg-frontend',
          },
          signal: controller.signal,
        }
      );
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
      setLoading(false);
    }
  };

  return { search, getSuggestions, loading, error };
};
