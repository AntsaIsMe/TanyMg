import { Children, useId, useMemo, useRef, useState } from 'react';

/**
 * Liste déroulante avec recherche. L'input est un combobox : flèches pour
 * parcourir, Entrée pour choisir, Échap pour fermer. La saisie filtre les
 * options, la valeur remontée reste celle du `<option>`.
 */
export default function Select({
  invalid = false,
  className = '',
  children,
  value,
  onChange,
  disabled = false,
  ...props
}) {
  const generatedId = useId();
  const listId = `${props.id ?? generatedId}-listbox`;
  const wrapperRef = useRef(null);

  const options = useMemo(
    () =>
      Children.toArray(children)
        .filter((child) => child?.props)
        .map((child) => ({
          value: String(child.props.value ?? ''),
          label: String(child.props.children ?? ''),
        })),
    [children]
  );

  const selectedLabel =
    options.find((option) => option.value === String(value ?? ''))?.label ?? '';

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(null);
  const [activeIndex, setActiveIndex] = useState(-1);

  const filtered = useMemo(() => {
    if (query === null) return options;
    const needle = query.trim().toLowerCase();
    if (!needle) return options;
    return options.filter((option) => option.label.toLowerCase().includes(needle));
  }, [options, query]);

  const openList = () => {
    if (disabled) return;
    setOpen(true);
    setActiveIndex(-1);
  };

  const closeList = () => {
    setOpen(false);
    setQuery(null);
    setActiveIndex(-1);
  };

  const selectOption = (option) => {
    closeList();
    if (onChange) onChange({ target: { value: option.value } });
  };

  const handleKeyDown = (event) => {
    if (disabled) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!open) openList();
        setActiveIndex((index) => Math.min(index + 1, filtered.length - 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!open) openList();
        setActiveIndex((index) => Math.max(index - 1, 0));
        break;
      case 'Enter':
        if (open && activeIndex >= 0 && filtered[activeIndex]) {
          event.preventDefault();
          selectOption(filtered[activeIndex]);
        }
        break;
      case 'Escape':
        if (open) {
          event.preventDefault();
          closeList();
        }
        break;
      case 'Tab':
        closeList();
        break;
      default:
        break;
    }
  };

  const displayValue = query ?? selectedLabel;

  return (
    <div
      ref={wrapperRef}
      className="relative w-full"
      onBlur={(event) => {
        if (!wrapperRef.current?.contains(event.relatedTarget)) closeList();
      }}
    >
      <input
        type="text"
        role="combobox"
        autoComplete="off"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          open && activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined
        }
        aria-invalid={invalid || undefined}
        value={displayValue}
        disabled={disabled}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
          setActiveIndex(-1);
        }}
        onFocus={openList}
        onClick={openList}
        onKeyDown={handleKeyDown}
        className={`w-full rounded-lg border bg-bg px-4 py-3 text-base text-gray-900 outline-none transition placeholder:text-gray-500 focus:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 ${
          invalid ? 'border-danger bg-danger-soft' : 'border-primary/20'
        } ${className}`}
        {...props}
      />

      {open && (
        <ul
          id={listId}
          role="listbox"
          className="pop-in absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-primary/20 bg-bg py-1 shadow-lg"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-2.5 text-sm text-gray-500">Aucun résultat</li>
          ) : (
            filtered.map((option, index) => {
              const isSelected = option.value === String(value ?? '');
              const isActive = index === activeIndex;
              return (
                <li
                  key={`${option.value}-${index}`}
                  id={`${listId}-option-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    selectOption(option);
                  }}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={`cursor-pointer px-3 py-2.5 text-sm text-primary-strong ${
                    isActive ? 'bg-secondary' : ''
                  } ${isSelected ? 'font-semibold' : ''}`}
                >
                  {option.label}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
