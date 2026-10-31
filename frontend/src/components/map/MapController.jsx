import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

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
