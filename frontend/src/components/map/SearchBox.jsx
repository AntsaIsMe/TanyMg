import { useEffect, useRef, useState } from 'react';
import { useGeocoding } from '../../hooks/useGeocoding';
import { resolveLocalPlace } from '../../services/geocodeService';
import SearchSuggestions from './SearchSuggestions';
import SearchSkeleton from './SearchSkeleton';

const MIN_QUERY_LENGTH = 3;
const SUGGESTION_LIMIT = 8;
const RESOLUTION_LIMIT = 20;

const AREA_LABELS = {
  region: 'Région',
  commune: 'Commune',
  fokontany: 'Fokontany',
};

/**
 * SearchBox searches parcel numbers, administrative areas, then addresses.
 *
 * Local suggestions resolve first. A unique code or name selects the place
 * directly; otherwise the backend falls back to Nominatim for addresses.
 *
 * @param {Object} props - Component props.
 * @param {Function} props.onPlaceSelected - Applies a normalized place.
 * @param {Object|null} props.activeArea - Current administrative filter.
 * @param {Function} props.onClearArea - Clears the administrative filter.
 */
const SearchBox = ({ onPlaceSelected, activeArea, onClearArea }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [hint, setHint] = useState(null);
  const [resolving, setResolving] = useState(false);
  const containerRef = useRef(null);
  const suggestionsAbort = useRef(null);
  const {
    search,
    getSuggestions,
    clearError,
    loading,
    suggestionsLoading,
    error,
  } = useGeocoding();

  useEffect(() => {
    if (query.trim().length < MIN_QUERY_LENGTH) return undefined;

    const controller = new AbortController();
    suggestionsAbort.current = controller;

    const timer = setTimeout(async () => {
      if (controller.signal.aborted) return;

      setSuggestions([]);
      setActiveIndex(-1);
      setOpen(true);

      const results = await getSuggestions(query, {
        limit: SUGGESTION_LIMIT,
        signal: controller.signal,
      });

      if (controller.signal.aborted) return;

      setSuggestions(results);
      setOpen(results.length > 0);
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, getSuggestions]);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  const applyPlace = (place) => {
    suggestionsAbort.current?.abort();
    onPlaceSelected(place);
    setQuery(place.name || place.display_name || place.code || '');
    setSuggestions([]);
    setOpen(false);
    setActiveIndex(-1);
    setHint(null);
  };

  const handleQueryChange = (event) => {
    const value = event.target.value;
    setQuery(value);
    setSuggestions([]);
    setOpen(false);
    setActiveIndex(-1);
    setHint(null);
    clearError();

    if (value.trim().length < MIN_QUERY_LENGTH) {
      suggestionsAbort.current?.abort();
    }
  };

  const handleSearch = async (event) => {
    event.preventDefault();
    event.stopPropagation();

    const value = query.trim();
    if (!value || resolving) return;

    suggestionsAbort.current?.abort();
    setOpen(false);
    setHint(null);
    setResolving(true);

    try {
      const localSuggestions = await getSuggestions(value, {
        limit: RESOLUTION_LIMIT,
      });
      const resolution = resolveLocalPlace(localSuggestions, value);

      if (resolution.type === 'match') {
        applyPlace(resolution.place);
        return;
      }

      if (resolution.type === 'ambiguous') {
        setSuggestions(resolution.places);
        setOpen(true);
        setActiveIndex(-1);
        setHint('Plusieurs lieux portent ce nom. Choisissez une suggestion.');
        return;
      }

      const place = await search(value);
      if (place) applyPlace(place);
    } finally {
      setResolving(false);
    }
  };

  const handleSelectSuggestion = (place) => {
    applyPlace(place);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      if (!suggestions.length) return;
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => (index + 1) % suggestions.length);
      return;
    }

    if (event.key === 'ArrowUp') {
      if (!suggestions.length) return;
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) =>
        index <= 0 ? suggestions.length - 1 : index - 1
      );
      return;
    }

    if (event.key === 'Enter' && open && activeIndex >= 0) {
      const place = suggestions[activeIndex];
      if (!place) return;
      event.preventDefault();
      handleSelectSuggestion(place);
      return;
    }

    if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  const handleClearArea = () => {
    suggestionsAbort.current?.abort();
    setQuery('');
    setSuggestions([]);
    setOpen(false);
    setActiveIndex(-1);
    setHint(null);
    clearError();
    onClearArea();
  };

  const busy = loading || resolving;
  const showSuggestions =
    open &&
    query.trim().length >= MIN_QUERY_LENGTH &&
    !suggestionsLoading &&
    suggestions.length > 0;
  const activeOptionId =
    open && activeIndex >= 0 ? `search-option-${activeIndex}` : undefined;
  const areaLabel = activeArea ? AREA_LABELS[activeArea.level] ?? 'Zone' : null;

  return (
    <div
      ref={containerRef}
      onClick={(event) => event.stopPropagation()}
      className="absolute top-3 left-14 right-3 z-1000 md:top-4 md:left-25 md:right-auto md:w-[22rem]"
    >
      <div className="relative">
        <form
          onSubmit={handleSearch}
          className="flex gap-2 rounded-lg border border-gray-200 bg-white p-2 shadow-lg"
        >
          <input
            type="text"
            value={query}
            onChange={handleQueryChange}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (suggestions.length) setOpen(true);
            }}
            placeholder="Parcelle, région, commune…"
            aria-label="Rechercher une parcelle, une région, une commune ou un fokontany"
            role="combobox"
            aria-autocomplete="list"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls="search-suggestions"
            aria-activedescendant={activeOptionId}
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 px-3 py-2 max-sm:px-1 max-sm:py-1 text-sm text-gray-700 outline-none"
          />
          <button
            type="submit"
            disabled={busy}
            aria-busy={busy}
            aria-label={busy ? 'Recherche en cours' : 'Rechercher'}
            className="min-h-9 max-sm:min-h-5 shrink-0 rounded-md bg-primary px-3 py-2 max-sm:px-2 max-sm:py-1 text-sm max-sm:text-xs font-medium text-white transition-colors hover:opacity-90 disabled:bg-gray-300"
          >
            {busy ? '…' : 'Rechercher'}
          </button>
        </form>

        {open &&
          query.trim().length >= MIN_QUERY_LENGTH &&
          suggestionsLoading && <SearchSkeleton />}

        {showSuggestions && (
          <SearchSuggestions
            suggestions={suggestions}
            activeIndex={activeIndex}
            onSelect={handleSelectSuggestion}
            onHover={setActiveIndex}
            notice={hint}
          />
        )}
      </div>

      {activeArea && (
        <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white/95 px-3 py-2 shadow-sm">
          <span className="min-w-0 truncate text-xs text-gray-600">
            <span className="font-medium text-gray-800">{areaLabel}</span>{' '}
            <span>{activeArea.name}</span>
          </span>
          <button
            type="button"
            onClick={handleClearArea}
            className="shrink-0 rounded px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-secondary"
          >
            Tout afficher
          </button>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600 shadow-sm"
        >
          {error}
        </p>
      )}
    </div>
  );
};

export default SearchBox;
