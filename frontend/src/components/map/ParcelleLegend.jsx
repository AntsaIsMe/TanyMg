import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { useMap } from 'react-leaflet';

const getBounds = (featureCollection) => {
  if (!featureCollection?.features?.length) return null;

  const bounds = L.geoJSON(featureCollection).getBounds();
  return bounds.isValid() ? bounds : null;
};

/**
 * Légende des statuts et bouton de recadrage sur l'étendue des parcelles.
 * Le conteneur est rendu dans la MapContainer pour accéder à l'instance Leaflet.
 */
const ParcelleLegend = ({ featureCollection, legend, total }) => {
  const map = useMap();
  const containerRef = useRef(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;

    L.DomEvent.disableClickPropagation(element);
    L.DomEvent.disableScrollPropagation(element);

    return undefined;
  }, [legend.length]);

  if (!legend?.length) return null;

  const handleRecenter = () => {
    const bounds = getBounds(featureCollection);
    if (bounds) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
    }
  };

  return (
    <div
      ref={containerRef}
      className="absolute top-32 right-3 z-[1000] w-56 rounded-lg border border-gray-200 bg-white/95 p-3 shadow-lg backdrop-blur md:top-4 md:right-4"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-600">
          Statut des parcelles
        </h2>
        <button
          type="button"
          onClick={handleRecenter}
          className="rounded px-1.5 py-1 text-[11px] font-medium text-primary transition-colors hover:bg-secondary"
        >
          Recentrer
        </button>
      </div>

      <ul className="space-y-1.5">
        {legend.map((item) => (
          <li
            key={item.code_statut}
            className="flex items-center justify-between gap-2 text-xs text-gray-700"
          >
            <span className="flex min-w-0 items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full border border-white shadow-sm"
                style={{ backgroundColor: item.couleur_statut }}
                aria-hidden="true"
              />
              <span className="truncate">{item.libelle_statut}</span>
            </span>
            <span className="tabular-nums text-gray-500">{item.count}</span>
          </li>
        ))}
      </ul>

      <p className="mt-2 border-t border-gray-100 pt-2 text-[11px] text-gray-500">
        {total} parcelle{total > 1 ? 's' : ''}
      </p>
    </div>
  );
};

export default ParcelleLegend;
