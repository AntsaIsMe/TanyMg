import React from 'react';

/**
 * SearchSkeleton component renders a loading state for search suggestions.
 * It shows a list of skeleton items with a shimmering animation using the theme's secondary color.
 *
 * @returns {JSX.Element} The skeleton loader component.
 */
const SearchSkeleton = () => {
  return (
    <ul className="absolute top-full left-0 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto z-[1001]">
      {[...Array(4)].map((_, index) => (
        <li
          key={index}
          className="px-3 py-3 border-b last:border-b-0 border-gray-100"
        >
          <div className="h-4 w-full bg-gray-100 rounded overflow-hidden relative">
            <div className="absolute inset-0 bg-secondary animate-shimmer w-1/2 h-full" />
          </div>
        </li>
      ))}
    </ul>
  );
};

export default SearchSkeleton;
