import { useEffect, useMemo } from 'react';
import { GeoJSON, MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';

const DEFAULT_CENTER = [-19, 47.5];

const POLYGON_STYLE = {
  color: '#0f6b4f',
  weight: 2,
  opacity: 1,
  fillColor: '#179D75',
  fillOpacity: 0.3,
};

function FitToGeometry({ geometry }) {
  const map = useMap();

  useEffect(() => {
    if (!geometry) return;
    const bounds = L.geoJSON(geometry).getBounds();
    if (!bounds.isValid()) return;

    map.fitBounds(bounds, {
      padding: [20, 20],
      maxZoom: 18,
      animate: false,
    });
  }, [geometry, map]);

  return null;
}

/**
 * Aperçu cartographique en lecture seule d'un polygone de parcelle.
 * La carte sert de repère visuel : les valeurs utiles (référence, surface)
 * restent affichées en texte à côté par les pages appelantes.
 */
export default function ParcellePolygonMap({
  geometry,
  numeroParcelle,
  className = '',
}) {
  const center = useMemo(() => {
    if (!geometry) return DEFAULT_CENTER;

    const bounds = L.geoJSON(geometry).getBounds();
    return bounds.isValid() ? bounds.getCenter() : DEFAULT_CENTER;
  }, [geometry]);

  if (!geometry) return null;

  const label = numeroParcelle
    ? `Aperçu du polygone de la parcelle ${numeroParcelle}`
    : 'Aperçu du polygone de la parcelle';

  return (
    <figure className={className}>
      <div className="isolate h-64 w-full overflow-hidden rounded-lg border border-primary/15 sm:h-72">
        <MapContainer
          center={center}
          zoom={16}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          <GeoJSON data={geometry} style={POLYGON_STYLE} />
          <FitToGeometry geometry={geometry} />
        </MapContainer>
      </div>
      <figcaption className="mt-2 text-xs text-gray-600">
        {label}. Faites glisser la carte pour situer le terrain.
      </figcaption>
    </figure>
  );
}
