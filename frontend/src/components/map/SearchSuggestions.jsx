import React from 'react';

/**
 * SearchSuggestions component renders a list of location results.
 *
 * @param {Object} props - Component props
 * @param {Array<{display_name: string, coords: number[]}>} props.suggestions - List of location suggestions.
 * @param {Function} props.onSelect - Callback function triggered when a suggestion is clicked.
 */
const SearchSuggestions = ({ suggestions, onSelect }) => {
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <ul className="absolute top-full left-0 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto z-[1001]">
      {suggestions.map((item, index) => (
        <li
          key={index}
          onClick={() => onSelect(item.coords, item.display_name)}
          className="px-3 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 border-b last:border-b-0 border-gray-100 transition-colors"
        >
          {item.display_name}
        </li>
      ))}
    </ul>
  );
};

export default SearchSuggestions;
