import { useCallback, useEffect, useState } from 'react';
import { listNotifications, markNotificationRead } from '../api/notificationApi';

const POLL_INTERVAL = 30_000;

export function useNotifications(enabled) {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async ({ signal } = {}) => {
    const result = await listNotifications({ signal });
    setNotifications(result.data);
    setUnread(result.meta.unread);
    setError('');
    return result;
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    let active = true;
    let controller = new AbortController();

    const tick = async () => {
      try {
        await refresh({ signal: controller.signal });
      } catch (loadError) {
        if (!active || loadError.name === 'AbortError') return;
        setError(loadError.message || 'Notifications indisponibles.');
      } finally {
        if (active) setLoading(false);
      }
    };

    tick();
    const timer = setInterval(() => {
      controller.abort();
      controller = new AbortController();
      tick();
    }, POLL_INTERVAL);

    return () => {
      active = false;
      clearInterval(timer);
      controller.abort();
    };
  }, [enabled, refresh]);

  const markRead = useCallback(
    async (id) => {
      await markNotificationRead(id);
      await refresh();
    },
    [refresh]
  );

  return { notifications, unread, loading, error, refresh, markRead };
}
