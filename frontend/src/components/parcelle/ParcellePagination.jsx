import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Pagination de la liste. Les boutons restent désactivés aux extrémités et
 * conservent une cible tactile de 44 px sur mobile.
 */
export default function ParcellePagination({
  page,
  totalPages,
  total,
  onPageChange,
}) {
  const hasPrevious = page > 1;
  const hasNext = page < totalPages;
  const countLabel = `${total} ${total > 1 ? 'parcelles' : 'parcelle'}`;

  return (
    <nav
      aria-label="Pagination des parcelles"
      className="mt-6 flex flex-wrap items-center justify-between gap-3"
    >
      <p className="text-sm text-gray-600">{countLabel}</p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={!hasPrevious}
          aria-label="Page précédente"
          className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-700 transition-colors enabled:hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span className="max-sm:sr-only">Précédent</span>
        </button>

        <span className="px-2 text-sm tabular-nums text-gray-600">
          Page {page} sur {Math.max(totalPages, 1)}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={!hasNext}
          aria-label="Page suivante"
          className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-700 transition-colors enabled:hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="max-sm:sr-only">Suivant</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
