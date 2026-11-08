import { useCallback, useEffect, useRef, useState } from 'react';

const geolocationSupported =
  typeof navigator !== 'undefined' && 'geolocation' in navigator;

/**
 * Browser geolocation.
 *
 * By default, requests the position once on mount (used by the map). Pass
 * `{ auto: false }` to keep the hook idle until `requestLocation()` is called,
 * e.g. when the itinerary dialog opens.
 *
 * @param {Object} [options]
 * @param {boolean} [options.auto=true] - Request the position on mount.
 * @returns {Object}
 * @returns {number[]|null} returns.location - [lat, lon] of the user, or null.
 * @returns {string} returns.status - 'idle' | 'locating' | 'granted' | 'denied' | 'unavailable' | 'unsupported'.
 * @returns {Function} returns.requestLocation - Requests the position on demand.
 */
export const useUserLocation = ({ auto = true } = {}) => {
  const [location, setLocation] = useState(null);
  const [status, setStatus] = useState(() => {
    if (!geolocationSupported) return 'unsupported';
    return auto ? 'locating' : 'idle';
  });
  const requestRef = useRef(null);

  const setResult = useCallback((loc, st) => {
    setLocation(loc);
    setStatus(st);
  }, []);

  useEffect(() => {
    if (!auto || !geolocationSupported) return undefined;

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
  }, [auto, setResult]);

  /**
   * Requests the position on demand. Resolves with [lat, lon] or rejects
   * with a status string ('denied' | 'unavailable' | 'unsupported').
   */
  const requestLocation = useCallback(() => {
    if (!geolocationSupported) {
      setStatus('unsupported');
      return Promise.reject('unsupported');
    }

    if (requestRef.current) {
      return requestRef.current;
    }

    setStatus('locating');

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
