export function ParcelleListSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="overflow-hidden rounded-xl border border-gray-200"
    >
      <span className="sr-only">Chargement des parcelles</span>
      {[...Array(4)].map((_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex items-center gap-4 border-b border-gray-100 p-4 last:border-b-0"
        >
          <div className="h-4 w-28 animate-pulse rounded bg-gray-100 motion-reduce:animate-none" />
          <div className="h-4 flex-1 animate-pulse rounded bg-gray-100 motion-reduce:animate-none" />
          <div className="h-4 w-20 animate-pulse rounded bg-gray-100 motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );
}

export function ParcelleListEmpty({
  outOfRange,
  hasActiveFilters,
  onReset,
  onResetPage,
}) {
  const message = hasActiveFilters
    ? 'Aucune parcelle ne correspond à ces filtres.'
    : outOfRange
      ? 'Cette page ne contient aucune parcelle.'
      : 'Aucune parcelle enregistrée.';

  return (
    <div className="rounded-xl border border-dashed border-gray-300 px-6 py-10 text-center">
      <p className="text-sm text-gray-600">{message}</p>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onReset}
          className="mt-4 inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-gray-200 px-4 text-sm font-medium text-primary-strong transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
        >
          Réinitialiser les filtres
        </button>
      )}

      {!hasActiveFilters && outOfRange && (
        <button
          type="button"
          onClick={onResetPage}
          className="mt-4 inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-gray-200 px-4 text-sm font-medium text-primary-strong transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
        >
          Revenir à la page 1
        </button>
      )}
    </div>
  );
}

export function ParcelleListError({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 px-6 py-8 text-center"
    >
      <p className="text-sm text-red-700">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-red-300 px-4 text-sm font-medium text-red-700 transition-colors hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
      >
        Réessayer
      </button>
    </div>
  );
}
