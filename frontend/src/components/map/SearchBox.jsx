import { useEffect, useState } from 'react';
import { useGeocoding } from '../../hooks/useGeocoding';
import SearchSuggestions from './SearchSuggestions';
import SearchSkeleton from './SearchSkeleton';

/**
 * SearchBox component provides a user interface to search for locations
 * and trigger a map view update.
 *
 * @param {Object} props - Component props
 * @param {Function} props.onLocationFound - Callback function called with [lat, lon] when a location is found
 */
const SearchBox = ({ onLocationFound }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const { search, getSuggestions, loading, suggestionsLoading, error } = useGeocoding();

  /**
   * Effect to handle debounced suggestions fetching.
   * triggers a fetch when query changes and has at least 3 characters.
   */
  useEffect(() => {
    if (query.length < 3) return undefined;

    const timer = setTimeout(async () => {
      const results = await getSuggestions(query);
      setSuggestions(results);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, getSuggestions]);

  /**
   * Clears stale suggestions as soon as the query becomes too short.
   * @param {Event} event - The input change event
   */
  const handleQueryChange = (event) => {
    const value = event.target.value;
    setQuery(value);

    if (value.length < 3) {
      setSuggestions([]);
    }
  };

  /**
   * Handles the form submission to search for the current query.
   * @param {Event} e - The form submission event
   */
  const handleSearch = async (e) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent event from bubbling to the map
    const coords = await search(query);
    if (coords) {
      onLocationFound(coords);
      setSuggestions([]);
    }
  };

  /**
   * Handles selection of a suggestion from the dropdown.
   * @param {number[]} coords - [lat, lon] of the selected location.
   * @param {string} name - Display name of the selected location.
   */
  const handleSelectSuggestion = (coords, name) => {
    onLocationFound(coords);
    setQuery(name);
    setSuggestions([]);
  };

  return (
    <div className="absolute top-4 left-4 md:left-[100px] z-[1000] w-full max-w-[320px] px-2">
      <form
        onSubmit={handleSearch}
        className="flex gap-2 p-2 bg-white rounded-lg shadow-lg border border-gray-200"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          type="text"
          value={query}
          onChange={handleQueryChange}
          placeholder="Rechercher un lieu..."
          className="flex-1 px-3 py-2 text-sm outline-none text-gray-700"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-3 py-2 text-sm font-medium text-white bg-primary rounded-md hover:opacity-90 disabled:bg-gray-300 transition-colors"
        >
          {loading ? '...' : 'Rechercher'}
        </button>
      </form>

      {query.length >= 3 && suggestionsLoading && (
        <SearchSkeleton />
      )}

      {query.length >= 3 && !suggestionsLoading && suggestions.length > 0 && (
        <SearchSuggestions
          suggestions={suggestions}
          onSelect={handleSelectSuggestion}
        />
      )}

      {error && (
        <div className="mt-2 p-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-md shadow-sm">
          {error}
        </div>
      )}
    </div>
  );
};

export default SearchBox;
