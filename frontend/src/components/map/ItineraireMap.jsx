import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  GeoJSON,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';

const ICON_START = L.divIcon({
  className: 'itineraire-marker-start',
  html:
    '<svg width="20" height="20" viewBox="0 0 20 20" fill="#0f6b4f" xmlns="http://www.w3.org/2000/svg"><circle cx="10" cy="10" r="8"/><path d="M10 6a4 4 0 110 8 4 4 0 010-8z" fill="white"/></svg>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const ICON_ARRIVAL = L.divIcon({
  className: 'itineraire-marker-arrival',
  html:
    '<svg width="20" height="20" viewBox="0 0 20 20" fill="#c0392b" xmlns="http://www.w3.org/2000/svg"><circle cx="10" cy="10" r="8"/><path d="M11 9l-2 2-1-1 1-1-2-2-1 1 3 3z" fill="white"/></svg>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const POLYGON_STYLE = {
  color: '#0f6b4f',
  weight: 2,
  opacity: 0.6,
  fillColor: '#179D75',
  fillOpacity: 0.15,
};

const ROUTE_STYLE = {
  color: '#0f6b4f',
  weight: 5,
  opacity: 0.9,
  lineCap: 'round',
  lineJoin: 'round',
};

const LAST_LEG_STYLE = {
  color: '#c0392b',
  weight: 4,
  opacity: 0.9,
  lineCap: 'round',
  lineJoin: 'round',
  dashArray: '8 8',
};

function FitToBounds({ features }) {
  const map = useMap();

  useEffect(() => {
    const valid = features
      .map((f) => (f?.geometry ? L.geoJSON(f).getBounds() : null))
      .filter((b) => b && b.isValid());
    if (valid.length === 0) return;

    const bounds = valid.reduce((acc, b) => acc.extend(b), valid[0]);
    map.fitBounds(bounds, {
      padding: [48, 48],
      maxZoom: 17,
      animate: false,
    });
  }, [features, map]);

  return null;
}

/**
 * Carte d'itinéraire.
 *
 * - Polygone de la parcelle en fond (demi-teinte).
 * - Tracé routier en vert plein.
 * - Dernier tronçon (point routier → centre de parcelle) en rouge pointillé.
 * - Marqueurs de départ et d'arrivée.
 * - Clic sur la carte pour choisir un nouveau point de départ.
 *
 * @param {Object} props
 * @param {Object} props.geometry - MultiPolygon de la parcelle
 * @param {Object} props.data - résultat normalisé de useItineraire
 * @param {number[]} props.from - [lat, lon] du départ actuel
 * @param {Function} props.onFromChange - appelé avec [lat, lon] au clic carte
 * @param {string} [props.className]
 */
export default function ItineraireMap({
  geometry,
  data,
  from,
  onFromChange,
  className = '',
}) {
  const [mapClickEnabled, setMapClickEnabled] = useState(true);

  const routeCoords = useMemo(() => {
    if (!data?.found || !data?.geometry?.coordinates) return null;
    return { type: 'LineString', coordinates: data.geometry.coordinates };
  }, [data]);

  const destination = data?.destination ?? null;
  const arrival = data?.arrival ?? null;

  const lastLegFeature = useMemo(() => {
    if (data?.found && arrival && destination) {
      return {
        type: 'LineString',
        coordinates: [
          [arrival.lon, arrival.lat],
          [destination.lon, destination.lat],
        ],
      };
    }
    return null;
  }, [data, arrival, destination]);

  const straightLineFeature = useMemo(() => {
    if (!data?.found && from && destination) {
      return {
        type: 'LineString',
        coordinates: [
          [from[1], from[0]],
          [destination.lon, destination.lat],
        ],
      };
    }
    return null;
  }, [data, from, destination]);

  const features = useMemo(
    () =>
      [geometry, routeCoords, lastLegFeature, straightLineFeature].filter(
        (f) => f && f.type === 'LineString' || (f && f.type === 'MultiPolygon')
      ),
    [geometry, routeCoords, lastLegFeature, straightLineFeature]
  );

  const map = useMap();

  const handleMapClick = useCallback((event) => {
    if (!mapClickEnabled || !onFromChange) return;
    const { lat, lng } = event.latlng;
    onFromChange([lat, lng]);
  }, [mapClickEnabled, onFromChange]);

  useEffect(() => {
    map.on('click', handleMapClick);
    return () => map.off('click', handleMapClick);
  }, [map, handleMapClick]);

  return (
    <div className={className}>
      <div className="isolate h-full w-full overflow-hidden rounded-lg border border-primary/15">
        <MapContainer
          center={from ?? [destination?.lat ?? -19, destination?.lon ?? 47.5]}
          zoom={15}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />

          {geometry && <GeoJSON data={geometry} style={POLYGON_STYLE} />}

          {routeCoords && (
            <GeoJSON data={routeCoords} style={ROUTE_STYLE} />
          )}

          {straightLineFeature && (
            <GeoJSON data={straightLineFeature} style={LAST_LEG_STYLE} />
          )}

          {lastLegFeature && (
            <GeoJSON data={lastLegFeature} style={LAST_LEG_STYLE} />
          )}

          {from && (
            <Marker position={from} icon={ICON_START}>
              <Popup>Votre d\u00e9part</Popup>
            </Marker>
          )}

          {destination && (
            <Marker position={[destination.lat, destination.lon]} icon={ICON_ARRIVAL}>
              <Popup>Centre de la parcelle</Popup>
            </Marker>
          )}

          <FitToBounds features={features} />
        </MapContainer>
      </div>

      {from && onFromChange && (
        <button
          type="button"
          onClick={() => {
            setMapClickEnabled(false);
            const bounds = L.geoJSON(
              { type: 'Point', coordinates: [from[1], from[0]] }
            ).getBounds();
            map.flyTo(bounds.getCenter(), 16, { duration: 1 });
            setTimeout(() => setMapClickEnabled(true), 1200);
          }}
          aria-label="Replacer le d\u00e9part au centre de la carte"
          className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 rounded-lg border border-primary/20 bg-white px-3 py-2 text-sm font-medium text-primary-strong shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
        >
          <span aria-hidden="true">&#8627;</span>
          D\u00e9part ici
        </button>
      )}
    </div>
  );
}
