import { useState, useRef, useEffect, Children } from 'react';

export default function Select({
  invalid = false,
  className = '',
  children,
  value,
  onChange,
  ...props
}) {
  const options = Children.toArray(children);
  const [search, setSearch] = useState(value ?? '');
  const [open, setOpen] = useState(false);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const filtered = options.filter((option) => {
    const label = String(option.props.children ?? '').toLowerCase();
    return label.includes(search.toLowerCase());
  });

  const selectOption = (optionValue, optionLabel) => {
    setSearch(optionLabel);
    setOpen(false);
    if (onChange) onChange({ target: { value: optionValue } });
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        inputRef.current &&
        !inputRef.current.contains(event.target) &&
        listRef.current &&
        !listRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const baseClasses = `w-full rounded-lg border px-3 py-2 text-primary-strong focus:outline-none focus:ring-2 focus:ring-primary ${invalid ? 'border-danger bg-danger-soft' : 'border-primary bg-bg'}`;

  return (
    <div className="relative w-full">
      <input
        ref={inputRef}
        type="text"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onMouseDown={() => setOpen((o) => !o)}
        className={`${baseClasses} ${className}`}
        {...props}
      />
      {open && filtered.length > 0 && (
        <ul ref={listRef} className="absolute z-10 w-full mt-1 rounded-lg border border-primary bg-bg shadow-lg max-h-60 overflow-y-auto">
          {filtered.map((option, i) => (
            <li
              key={i}
              onMouseDown={(e) => {
                e.preventDefault();
                selectOption(option.props.value, String(option.props.children));
              }}
              className={`px-3 py-2 cursor-pointer text-primary-strong hover:bg-secondary ${
                String(option.props.value) === String(value) ? 'font-medium bg-secondary' : ''
              }`}
            >
              {option.props.children}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
