import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

/**
 * MapController is a headless component that programmatically controls the map view.
 *
 * @param {Object} props - Component props
 * @param {number[]|null} props.targetLocation - Coordinates [lat, lon] to move the map to.
 */
const MapController = ({ targetLocation }) => {
  const map = useMap();

  useEffect(() => {
    if (targetLocation) {
      map.flyTo(targetLocation, 13, {
        duration: 1.5,
      });
    }
  }, [targetLocation, map]);

  return null; // Headless component
};

export default MapController;
