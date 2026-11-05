import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { useMap } from 'react-leaflet';

// Maximum distance (metres) between the fallback centre and a parcelle for it
// to be included in the initial fit. PARC-TEST-001 sits in the Tasman Sea and
// would otherwise zoom the map out to the whole world.
export const MAX_FIT_DISTANCE_M = 50_000;

// Keep the opening view close enough to read the parcelles, even when the
// automatic fit would otherwise zoom out to accommodate large parcels.
export const MIN_FOCUS_ZOOM = 15;

const selectNearbyFeatures = (featureCollection, fallbackCenter) => {
  if (!fallbackCenter) return featureCollection.features;

  const origin = L.latLng(fallbackCenter);
  return featureCollection.features.filter((feature) => {
    const bounds = L.geoJSON(feature).getBounds();
    return (
      bounds.isValid() &&
      origin.distanceTo(bounds.getCenter()) <= MAX_FIT_DISTANCE_M
    );
  });
};

/**
 * Recadre la carte une seule fois, dès que les premières parcelles sont
 * disponibles. Les recherches utilisateur ultérieures restent prioritaires.
 *
 * Quand la géolocalisation est accordée, le cadrage automatique est désactivé :
 * la carte suit la position de l'utilisateur. Sinon, seules les parcelles
 * proches du centre de repli (Vontovorona) sont prises en compte, pour éviter
 * un dézoom mondial dû à une parcelle isolée.
 *
 * @param {Object} props - Component props
 * @param {Object} props.featureCollection - GeoJSON FeatureCollection of parcelles.
 * @param {number[]|null} props.userLocation - [lat, lon] when geolocation is granted.
 * @param {number[]} props.fallbackCenter - [lat, lon] used when geolocation is unavailable.
 * @param {boolean} [props.disabled] - Skips the automatic fit while a search is active.
 */
const FitToParcelles = ({
  featureCollection,
  userLocation,
  fallbackCenter,
  disabled = false,
}) => {
  const map = useMap();
  const hasFitted = useRef(false);

  useEffect(() => {
    if (disabled || hasFitted.current || !featureCollection?.features?.length) {
      return;
    }

    if (userLocation) {
      hasFitted.current = true;
      return;
    }

    const features = selectNearbyFeatures(featureCollection, fallbackCenter);
    if (!features.length) return;

    const bounds = L.geoJSON({
      ...featureCollection,
      features,
    }).getBounds();
    if (!bounds.isValid()) return;

    map.fitBounds(bounds, {
      padding: [24, 24],
      maxZoom: 17,
      animate: false,
    });

    if (map.getZoom() < MIN_FOCUS_ZOOM) {
      map.setZoom(MIN_FOCUS_ZOOM);
    }

    hasFitted.current = true;
  }, [featureCollection, userLocation, fallbackCenter, disabled, map]);

  return null;
};

export default FitToParcelles;
