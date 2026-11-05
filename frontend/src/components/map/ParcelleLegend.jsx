import { useEffect, useRef } from 'react';
import L from 'leaflet';

/**
 * Légende des statuts de vente. Chaque statut agit comme un filtre : le clic
 * masque ou réaffiche les parcelles correspondantes. Le fond plein signale un
 * statut affiché, le fond retiré signale un statut masqué.
 */
const ParcelleLegend = ({ legend, hiddenStatuts, onToggleStatut }) => {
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
      className="absolute bottom-3 left-3 right-3 z-[1000] p-1 sm:left-auto sm:right-3 sm:w-56"
    >
      <ul className="grid grid-cols-1 gap-x-3 gap-y-1.5 max-md:grid-cols-3 max-sm:gap-x-1">
        {legend.map((item) => {
          const visible = !hiddenStatuts?.has(item.code_statut);

          return (
            <li key={item.code_statut}>
              <button
                type="button"
                aria-pressed={visible}
                aria-label={`${
                  visible ? 'Masquer' : 'Afficher'
                } les parcelles ${item.libelle_statut}`}
                onClick={() => onToggleStatut(item.code_statut)}
                className={`flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-md border px-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong ${
                  visible
                    ? 'border-gray-200 bg-bg text-gray-800 hover:bg-gray-100'
                    : 'border-transparent bg-transparent text-gray-600 [text-shadow:0_1px_2px_rgba(255,255,255,0.95)] hover:bg-bg/80'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full border border-white shadow-sm"
                    style={{
                      backgroundColor: visible
                        ? item.couleur_statut
                        : '#9ca3af',
                    }}
                    aria-hidden="true"
                  />
                  <span
                    className={`truncate ${
                      visible ? '' : 'line-through decoration-gray-400'
                    }`}
                  >
                    {item.libelle_statut}
                  </span>
                </span>
                <span className="tabular-nums text-gray-600">{item.count}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default ParcelleLegend;
