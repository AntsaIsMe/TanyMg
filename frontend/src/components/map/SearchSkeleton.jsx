/**
 * SearchSkeleton component renders a loading state for search suggestions.
 * It shows a list of skeleton items with a shimmering animation using the theme's secondary color.
 *
 * @returns {JSX.Element} The skeleton loader component.
 */
const SearchSkeleton = () => {
  return (
    <ul
      role="status"
      aria-label="Chargement des suggestions"
      className="absolute top-full left-0 z-[1001] mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg"
    >
      {[...Array(4)].map((_, index) => (
        <li
          key={index}
          className="border-b border-gray-100 px-3 py-3 last:border-b-0"
        >
          <div className="relative h-4 w-full overflow-hidden rounded bg-gray-100">
            <div className="animate-shimmer absolute inset-0 h-full w-1/2 bg-secondary" />
          </div>
        </li>
      ))}
    </ul>
  );
};

export default SearchSkeleton;
