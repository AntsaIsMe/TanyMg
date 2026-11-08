const TAB_BASE =
  'inline-flex shrink-0 cursor-pointer items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-strong';

function handleKeyDown(event, index, tabs, idPrefix, onChange) {
  const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
  if (!keys.includes(event.key)) return;

  event.preventDefault();

  let nextIndex = index;
  if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
  if (event.key === 'ArrowLeft') {
    nextIndex = (index - 1 + tabs.length) % tabs.length;
  }
  if (event.key === 'Home') nextIndex = 0;
  if (event.key === 'End') nextIndex = tabs.length - 1;

  const nextTab = tabs[nextIndex];
  onChange(nextTab.key);
  document.getElementById(`${idPrefix}-tab-${nextTab.key}`)?.focus();
}

export default function DossierTabs({
  tabs,
  active,
  counts,
  onChange,
  idPrefix,
}) {
  return (
    <div
      role="tablist"
      aria-label="Sections des dossiers"
      className="mt-5 flex gap-1 overflow-x-auto border-b border-primary/10"
    >
      {tabs.map((tab, index) => {
        const selected = tab.key === active;
        const count = counts?.[tab.countKey] ?? 0;
        const showCount = !tab.hideZeroCount || count > 0;

        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${tab.key}`}
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel-${tab.key}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.key)}
            onKeyDown={(event) =>
              handleKeyDown(event, index, tabs, idPrefix, onChange)
            }
            className={`${TAB_BASE} ${
              selected
                ? 'border-primary-strong text-primary-strong'
                : 'border-transparent text-gray-600 hover:text-primary-strong'
            }`}
          >
            {tab.label}
            {showCount && (
              <span
                className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                  selected
                    ? 'bg-primary-strong text-white'
                    : 'bg-secondary text-primary-strong'
                }`}
                aria-hidden="true"
              >
                {count > 99 ? '99+' : count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
