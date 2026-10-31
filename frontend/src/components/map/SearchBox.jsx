import React, { useState } from 'react';
import { useGeocoding } from '../../hooks/useGeocoding';

const SearchBox = ({ onLocationFound }) => {
  const [query, setQuery] = useState('');
  const { search, loading, error } = useGeocoding();

  const handleSearch = async (e) => {
    e.preventDefault();
    const coords = await search(query);
    if (coords) {
      onLocationFound(coords);
    }
  };

  return (
    <div className="absolute top-4 left-4 z-[1000] w-80">
      <form onSubmit={handleSearch} className="flex gap-2 p-2 bg-white rounded-lg shadow-md border border-gray-200">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for a location..."
          className="flex-1 px-3 py-2 text-sm outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
        >
          {loading ? '...' : 'Search'}
        </button>
      </form>
      {error && (
        <div className="mt-2 p-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-md shadow-sm">
          {error}
        </div>
      )}
    </div>
  );
};

export default SearchBox;
