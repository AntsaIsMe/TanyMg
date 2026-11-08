import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useAuth } from '../../auth/authContext';
import { useNotifications } from '../../hooks/useNotifications';
import { refreshDossierCounts } from '../dossiers/dossierCountsContext';
import { formatDateTime } from '../../utils/demandeDates';

const ICON_BUTTON =
  'relative inline-flex cursor-pointer items-center justify-center rounded-full bg-secondary p-3 text-primary-strong transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong';

export default function NotificationBell() {
  const { compte } = useAuth();
  const navigate = useNavigate();
  const { notifications, unread, loading, error, refresh, markRead } =
    useNotifications(Boolean(compte));
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  if (!compte) return null;

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) refresh().catch(() => {});
  };

  const handleSelect = async (notification) => {
    try {
      if (!notification.lu_at) {
        await markRead(notification.numero_notification);
      }
    } catch {
      // La navigation reste utile même si le marquage échoue.
    }

    setOpen(false);
    refreshDossierCounts();

    if (notification.numero_vente) {
      navigate(`/vente/${notification.numero_vente}`);
      return;
    }

    if (notification.numero_demande) {
      navigate(`/demandes/${notification.numero_demande}`);
      return;
    }

    navigate('/dossiers');
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label={
          unread > 0
            ? `Notifications, ${unread} non lue${unread > 1 ? 's' : ''}`
            : 'Notifications'
        }
        aria-haspopup="true"
        aria-expanded={open}
        className={ICON_BUTTON}
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {unread > 0 && (
          <span
            className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white"
            aria-hidden="true"
          >
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-[100] mt-2 w-[min(20rem,calc(100vw-1rem))] overflow-hidden rounded-xl border border-primary/15 bg-white shadow-lg">
          <div className="flex items-center justify-between gap-3 border-b border-primary/10 px-4 py-3">
            <p className="text-sm font-semibold text-primary-strong">Notifications</p>
            <span className="text-xs text-gray-500">
              {unread > 0 ? `${unread} non lue${unread > 1 ? 's' : ''}` : 'À jour'}
            </span>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading && (
              <p className="px-4 py-3 text-sm text-gray-600" aria-live="polite">
                Chargement des notifications…
              </p>
            )}

            {!loading && error && (
              <p role="alert" className="px-4 py-3 text-sm text-danger">
                {error}
              </p>
            )}

            {!loading && !error && notifications.length === 0 && (
              <p className="px-4 py-3 text-sm text-gray-600">
                Aucune notification.
              </p>
            )}

            {notifications.length > 0 && (
              <ul className="divide-y divide-primary/10">
                {notifications.map((notification) => (
                  <li key={notification.numero_notification}>
                    <button
                      type="button"
                      onClick={() => handleSelect(notification)}
                      className="flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-strong"
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          notification.lu_at
                            ? 'border border-gray-300'
                            : 'bg-primary-strong'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-sm ${
                            notification.lu_at
                              ? 'text-gray-600'
                              : 'font-medium text-gray-900'
                          }`}
                        >
                          {notification.message_notification}
                        </span>
                        <span className="mt-1 flex flex-wrap gap-x-2 text-xs text-gray-500">
                          {notification.code_demande && (
                            <span>{notification.code_demande}</span>
                          )}
                          {notification.numero_vente && (
                            <span>Dossier n° {notification.numero_vente}</span>
                          )}
                          <time dateTime={notification.envoye_at}>
                            {formatDateTime(notification.envoye_at)}
                          </time>
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
