import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

/**
 * MapController is a headless component that programmatically controls the map view.
 *
 * @param {Object} props - Component props.
 * @param {Object|null} props.target - `{ type: 'point', coords, zoom }` or
 * `{ type: 'bounds', bounds }`.
 */
const MapController = ({ target }) => {
  const map = useMap();

  useEffect(() => {
    if (!target) return;

    if (target.type === 'bounds') {
      const { minLon, minLat, maxLon, maxLat } = target.bounds ?? {};
      if (![minLon, minLat, maxLon, maxLat].every(Number.isFinite)) return;

      map.flyToBounds(
        [
          [minLat, minLon],
          [maxLat, maxLon],
        ],
        {
          padding: target.padding ?? [40, 40],
          maxZoom: target.maxZoom ?? 16,
          duration: 1.2,
        }
      );
      return;
    }

    if (target.type === 'point') {
      const [lat, lon] = target.coords ?? [];
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;

      map.flyTo([lat, lon], target.zoom ?? 15, { duration: 1.2 });
    }
  }, [target, map]);

  return null; // Headless component
};

export default MapController;
