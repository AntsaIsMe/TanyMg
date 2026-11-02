const LEVEL_LABELS = {
  parcelle: 'Parcelle',
  region: 'Région',
  commune: 'Commune',
  fokontany: 'Fokontany',
  lieu: 'Lieu',
};

const badgeClass = (level) =>
  level === 'parcelle'
    ? 'bg-secondary text-primary'
    : 'bg-gray-100 text-gray-500';

/**
 * SearchSuggestions renders the local result list below the search input.
 *
 * @param {Object} props - Component props.
 * @param {Array<Object>} props.suggestions - Normalized suggestions.
 * @param {number} props.activeIndex - Keyboard-highlighted option.
 * @param {Function} props.onSelect - Applies the selected suggestion.
 * @param {Function} props.onHover - Syncs the highlighted option on hover.
 * @param {string|null} [props.notice] - Optional message shown above the options.
 */
const SearchSuggestions = ({
  suggestions,
  activeIndex,
  onSelect,
  onHover,
  notice,
}) => {
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="absolute top-full left-0 z-[1001] mt-1 w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
      {notice && (
        <p className="border-b border-gray-100 bg-secondary px-3 py-2 text-xs text-gray-600">
          {notice}
        </p>
      )}

      <ul
        id="search-suggestions"
        role="listbox"
        aria-label="Suggestions de recherche"
        className="max-h-64 overflow-y-auto"
      >
        {suggestions.map((item, index) => {
          const label = LEVEL_LABELS[item.level] ?? LEVEL_LABELS.lieu;
          const active = index === activeIndex;
          const name = item.display_name || item.name || item.code;

          return (
            <li
              key={`${item.level}-${item.code}-${index}`}
              id={`search-option-${index}`}
              role="option"
              aria-selected={active}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onSelect(item)}
              onMouseEnter={() => onHover(index)}
              className={`cursor-pointer border-b border-gray-100 px-3 py-2.5 transition-colors last:border-b-0 ${
                active ? 'bg-secondary' : 'bg-white'
              }`}
            >
              <span
                className="block truncate text-sm text-gray-700"
                title={name}
              >
                {name}
              </span>
              <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[11px] text-gray-400">
                <span
                  className={`shrink-0 rounded px-1 py-0.5 font-medium uppercase tracking-wide ${badgeClass(
                    item.level
                  )}`}
                >
                  {label}
                </span>
                {item.code && item.code !== name && (
                  <span className="truncate">{item.code}</span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default SearchSuggestions;
