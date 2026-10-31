import { useState } from 'react';

/**
 * Hook to handle geocoding requests using the Nominatim API.
 *
 * @returns {Object} An object containing the search function and state.
 * @returns {Function} returns.search - Async function to search for coordinates.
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

  return { search, loading, error };
};
