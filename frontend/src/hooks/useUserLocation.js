import { useEffect, useState } from 'react';

const geolocationSupported =
  typeof navigator !== 'undefined' && 'geolocation' in navigator;

/**
 * Requests the browser geolocation once on mount and exposes the result.
 * The map falls back to a default centre when the position is denied or
 * unavailable, so this hook never blocks the initial render.
 *
 * @returns {Object} An object containing the position and the request status.
 * @returns {number[]|null} returns.location - [lat, lon] of the user, or null.
 * @returns {string} returns.status - 'locating' | 'granted' | 'denied' | 'unavailable' | 'unsupported'.
 */
export const useUserLocation = () => {
  const [location, setLocation] = useState(null);
  const [status, setStatus] = useState(
    geolocationSupported ? 'locating' : 'unsupported'
  );

  useEffect(() => {
    if (!geolocationSupported) return undefined;

    let cancelled = false;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (cancelled) return;
        setLocation([position.coords.latitude, position.coords.longitude]);
        setStatus('granted');
      },
      (error) => {
        if (cancelled) return;
        setStatus(
          error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable'
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );

    return () => {
      cancelled = true;
    };
  }, []);

  return { location, status };
};
