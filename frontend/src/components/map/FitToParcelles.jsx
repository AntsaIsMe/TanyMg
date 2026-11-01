import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { useMap } from 'react-leaflet';

/**
 * Recadre la carte une seule fois, dès que les premières parcelles sont
 * disponibles. Les recherches utilisateur ultérieures restent prioritaires.
 */
const FitToParcelles = ({ featureCollection }) => {
  const map = useMap();
  const hasFitted = useRef(false);

  useEffect(() => {
    if (hasFitted.current || !featureCollection?.features?.length) return;

    const bounds = L.geoJSON(featureCollection).getBounds();
    if (!bounds.isValid()) return;

    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
    hasFitted.current = true;
  }, [featureCollection, map]);

  return null;
};

export default FitToParcelles;
