/**
 * Bandeau d'état de la carte : chargement, erreur ou absence de parcelles.
 */
const MapNotice = ({ loading, error, empty, emptyMessage, onRetry }) => {
  if (!loading && !error && !empty) return null;

  return (
    <div className="absolute bottom-24 left-1/2 z-[1000] w-[min(92vw,26rem)] -translate-x-1/2 sm:bottom-6">
      <div
        className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm shadow-lg ${
          error
            ? 'border-red-200 bg-red-50 text-red-700'
            : 'border-gray-200 bg-white/95 text-gray-700'
        }`}
      >
        <span>
          {loading && 'Chargement des parcelles…'}
          {!loading && error && error}
          {!loading && !error && empty && (emptyMessage || 'Aucune parcelle à afficher.')}
        </span>

        {error && (
          <button
            type="button"
            onClick={onRetry}
            className="shrink-0 rounded-md border border-red-300 px-2 py-1 text-xs font-medium transition-colors hover:bg-red-100"
          >
            Réessayer
          </button>
        )}
      </div>
    </div>
  );
};

export default MapNotice;
