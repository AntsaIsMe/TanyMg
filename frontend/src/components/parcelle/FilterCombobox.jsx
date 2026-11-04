import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

const MAX_VISIBLE = 50;

const normalize = (value) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/**
 * Liste déroulante filtrable, utilisée pour les zones administratives.
 * La recherche ignore la casse et les accents.
 */
export default function FilterCombobox({
  id,
  label,
  value,
  options,
  onChange,
  placeholder = 'Toutes',
  loading = false,
  error = null,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const generatedId = useId();
  const baseId = (id ?? generatedId).replace(/:/g, '');
  const labelId = `${baseId}-label`;
  const listId = `${baseId}-list`;
  const selected = options.find((option) => option.code === value) ?? null;

  const matches = useMemo(() => {
    const needle = normalize(query.trim());
    if (!needle) return options;

    return options.filter((option) => normalize(option.name).includes(needle));
  }, [options, query]);

  const visible = useMemo(
    () => [{ code: '', name: placeholder }, ...matches.slice(0, MAX_VISIBLE)],
    [matches, placeholder]
  );

  useEffect(() => {
    if (!open) return undefined;

    const timer = setTimeout(() => inputRef.current?.focus(), 0);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false);
        setQuery('');
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  const select = (code) => {
    onChange(code);
    setOpen(false);
    setQuery('');
    setActiveIndex(-1);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % visible.length);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) =>
        index <= 0 ? visible.length - 1 : index - 1
      );
      return;
    }

    if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault();
      select(visible[activeIndex]?.code ?? '');
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      setQuery('');
    }
  };

  const hiddenCount = Math.max(matches.length - MAX_VISIBLE, 0);

  return (
    <div ref={containerRef} className="relative">
      <span id={labelId} className="block text-xs font-medium text-gray-600">
        {label}
      </span>

      <button
        type="button"
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => {
          if (open) {
            setOpen(false);
            setQuery('');
            setActiveIndex(-1);
          } else {
            setOpen(true);
          }
        }}
        className="mt-1 flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white px-3 text-left text-sm transition-colors hover:border-gray-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
      >
        <span
          className={`min-w-0 truncate ${
            selected ? 'text-gray-900' : 'text-gray-500'
          }`}
        >
          {selected?.name || placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-gray-500 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="absolute top-full left-0 z-30 mt-1 w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
          <div className="border-b border-gray-100 p-2">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(-1);
              }}
              onKeyDown={handleKeyDown}
              placeholder={`Rechercher ${label.toLowerCase()}`}
              aria-label={`Rechercher dans ${label.toLowerCase()}`}
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={
                activeIndex >= 0 ? `${baseId}-option-${activeIndex}` : undefined
              }
              autoComplete="off"
              spellCheck={false}
              className="min-h-9 w-full rounded-md border border-gray-200 px-2 text-sm text-gray-900 placeholder:text-gray-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
            />
          </div>

          {loading && (
            <p className="px-3 py-2 text-xs text-gray-600">Chargement…</p>
          )}

          {error && (
            <p role="alert" className="px-3 py-2 text-xs text-red-600">
              {error}
            </p>
          )}

          <ul
            id={listId}
            role="listbox"
            aria-label={label}
            className="max-h-60 overflow-y-auto"
          >
            {visible.map((option, index) => {
              const isActive = index === activeIndex;
              const isSelected = option.code === value;

              return (
                <li
                  key={option.code || 'all'}
                  id={`${baseId}-option-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => select(option.code)}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={`cursor-pointer border-b border-gray-100 px-3 py-2.5 text-sm transition-colors last:border-b-0 ${
                    isActive ? 'bg-secondary' : 'bg-white'
                  } ${isSelected ? 'font-medium text-primary-strong' : 'text-gray-700'}`}
                >
                  <span className="flex min-w-0 items-center justify-between gap-2">
                    <span className="truncate">{option.name}</span>
                    {isSelected && (
                      <span className="shrink-0 text-xs text-primary-strong">
                        Sélectionné
                      </span>
                    )}
                  </span>
                </li>
              );
            })}

            {!loading && !error && visible.length === 1 && (
              <li className="px-3 py-2 text-xs text-gray-600">
                Aucune zone ne correspond.
              </li>
            )}
          </ul>

          {hiddenCount > 0 && (
            <p className="border-t border-gray-100 px-3 py-2 text-xs text-gray-600">
              {hiddenCount} autre{hiddenCount > 1 ? 's' : ''} résultat
              {hiddenCount > 1 ? 's' : ''}, affinez la recherche.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
