import { useEffect, useRef } from 'react';
import L from 'leaflet';

/**
 * Légende des statuts et bouton de recadrage sur l'étendue des parcelles.
 * Le conteneur est rendu dans la MapContainer pour accéder à l'instance Leaflet.
 */
const ParcelleLegend = ({legend }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;

    L.DomEvent.disableClickPropagation(element);
    L.DomEvent.disableScrollPropagation(element);

    return undefined;
  }, [legend.length]);

  if (!legend?.length) return null;


  return (
    <div
      ref={containerRef}
      className="absolute bottom-3 left-3 right-3 z-[1000] rounded-lg border border-gray-200 bg-white/95 p-3 shadow-lg backdrop-blur sm:left-auto sm:right-3 sm:w-56"
    >
      <ul className="grid max-md:grid-cols-3 gap-x-3  max-sm:gap-x-1 gap-y-1.5 grid-cols-1">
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
    </div>
  );
};

export default ParcelleLegend;
