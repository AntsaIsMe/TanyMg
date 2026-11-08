import { useCallback, useEffect, useRef, useState } from 'react';

const geolocationSupported =
  typeof navigator !== 'undefined' && 'geolocation' in navigator;

/**
 * Requests the browser geolocation once on mount and exposes the result.
 * The map falls back to a default centre when the position is denied or
 * unavailable, so this hook never blocks the initial render.
 *
 * `requestLocation()` can be called later (e.g. from the itinerary dialog)
 * to ask for the position on demand, independently of the mount request.
 *
 * @returns {Object}
 * @returns {number[]|null} returns.location - [lat, lon] of the user, or null.
 * @returns {string} returns.status - 'locating' | 'granted' | 'denied' | 'unavailable' | 'unsupported'.
 * @returns {Function} returns.requestLocation - Requests the position on demand.
 */
export const useUserLocation = () => {
  const [location, setLocation] = useState(null);
  const [status, setStatus] = useState(
    geolocationSupported ? 'locating' : 'unsupported'
  );
  const requestRef = useRef(null);

  const setResult = useCallback((loc, st) => {
    setLocation(loc);
    setStatus(st);
  }, []);

  useEffect(() => {
    if (!geolocationSupported) return undefined;

    let cancelled = false;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (cancelled) return;
        setResult([position.coords.latitude, position.coords.longitude], 'granted');
      },
      (error) => {
        if (cancelled) return;
        setResult(
          null,
          error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable'
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );

    return () => {
      cancelled = true;
    };
  }, [setResult]);

  /**
   * Requests the position on demand. Resolves with [lat, lon] or rejects
   * with a status string ('denied' | 'unavailable').
   */
  const requestLocation = useCallback(() => {
    if (!geolocationSupported) {
      return Promise.reject('unsupported');
    }

    if (requestRef.current) {
      return requestRef.current;
    }

    const promise = new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = [position.coords.latitude, position.coords.longitude];
          setResult(loc, 'granted');
          requestRef.current = null;
          resolve(loc);
        },
        (error) => {
          const st =
            error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable';
          setResult(null, st);
          requestRef.current = null;
          reject(st);
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
      );
    });

    requestRef.current = promise;
    return promise;
  }, [setResult]);

  return { location, status, requestLocation };
};
