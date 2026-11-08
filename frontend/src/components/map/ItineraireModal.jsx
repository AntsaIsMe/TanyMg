import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Compass, AlertTriangle, MapPin } from 'lucide-react';
import { useItineraire } from '../../hooks/useItineraire';
import { useUserLocation } from '../../hooks/useUserLocation';
import ItineraireMap from './ItineraireMap';
import {
  formatDistance,
  formatDuration,
  googleMapsUrl,
} from '../../services/itineraireService';
import { SECONDARY_BUTTON } from '../../pages/profile/profileStyles';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const MODES = [
  { value: 'driving', label: 'Voiture' },
  { value: 'foot', label: 'À pied' },
];

/**
 * Dialogue d'itinéraire vers une parcelle.
 *
 * Ouvert depuis la fiche de la parcelle ou depuis le popup de la carte. À
 * l'ouverture, demande la géolocalisation. Si elle est refusée, l'utilisateur
 * peut cliquer sur la carte pour choisir son point de départ ; aucun blocage.
 *
 * Affiche le tracé (voiture ou à pied), la distance et la durée totales, le
 * dernier tronçon vers le centre de la parcelle, et un lien externe Google
 * Maps toujours disponible (y compris en cas d'erreur de routage).
 *
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {Object} props.parcelle - { numero_parcelle, centre? }
 * @param {Object} props.geometry - MultiPolygon de la parcelle
 * @param {Function} props.onClose
 */
export default function ItineraireModal({ isOpen, parcelle, geometry, onClose }) {
  const panelRef = useRef(null);
  const previouslyFocusedRef = useRef(null);
  const { location: userLocation, status: locationStatus, requestLocation } =
    useUserLocation({ auto: false });

  const [manualFrom, setManualFrom] = useState(null);
  const [mode, setMode] = useState('driving');

  // Départ : point cliqué sur la carte, sinon position géolocalisée.
  const from = manualFrom ?? userLocation ?? null;

  const { status, data, error, start, reset } = useItineraire({
    parcelle: parcelle?.numero_parcelle ?? null,
    mode,
  });

  // Recalcule quand le départ, le mode ou la parcelle change.
  useEffect(() => {
    if (!from) return;
    start(from, mode);
  }, [from, mode, start, parcelle?.numero_parcelle]);

  // Destination : centre exact renvoyé par le serveur, sinon centre estimé
  // depuis la géométrie (utile depuis /carte avant le calcul).
  const destination = data?.destination ?? parcelle?.centre ?? null;

  // Lien Google Maps dérivé du départ et de la destination.
  const googleUrl = useMemo(() => {
    if (!from || !destination) return null;
    return googleMapsUrl({
      from,
      to: [destination.lat, destination.lon],
      mode,
    });
  }, [from, destination, mode]);

  // À l'ouverture : gestion du focus et demande de géolocalisation.
  useEffect(() => {
    if (!isOpen) return undefined;
    previouslyFocusedRef.current = document.activeElement;

    const node = panelRef.current;
    if (node) {
      const focusable = node.querySelectorAll(FOCUSABLE);
      if (focusable.length > 0) focusable[0].focus();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !node) return;
      const focusable = [...node.querySelectorAll(FOCUSABLE)];
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocusedRef.current instanceof HTMLElement) {
        previouslyFocusedRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  // Demande la position à l'ouverture, une seule fois.
  useEffect(() => {
    if (!isOpen || userLocation) return;
    requestLocation().catch(() => undefined);
  }, [isOpen, userLocation, requestLocation]);

  const handleMapFromChange = useCallback((nextFrom) => {
    setManualFrom(nextFrom);
  }, []);

  const handleRetryLocation = useCallback(() => {
    setManualFrom(null);
    reset();
    requestLocation().catch(() => undefined);
  }, [reset, requestLocation]);

  const close = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const titre = `Itinéraire vers la parcelle ${parcelle?.numero_parcelle ?? ''}`;
  const distanceText = Number.isFinite(data?.distanceM)
    ? formatDistance(data.distanceM)
    : '–';
  const durationText = Number.isFinite(data?.durationS)
    ? formatDuration(data.durationS)
    : '–';
  const lastLegText = data?.lastLeg
    ? `${formatDistance(data.lastLeg.distanceM)}, environ ${formatDuration(data.lastLeg.durationS)}`
    : null;

  const locating = locationStatus === 'locating';
  const loading = locating || status === 'loading';
  const locationDenied =
    locationStatus === 'denied' || locationStatus === 'unavailable';
  const hasError = status === 'error';

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[1200] flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="itineraire-titre"
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl border border-primary/20 bg-bg shadow-2xl sm:max-w-4xl sm:rounded-2xl sm:my-6"
      >
        <div className="flex items-start justify-between gap-4 border-b border-primary/10 bg-secondary px-4 py-3 sm:px-5 sm:py-4">
          <div>
            <h2 id="itineraire-titre" className="text-lg font-bold text-primary-strong">
              {titre}
            </h2>
            <p className="mt-0.5 text-sm text-gray-600">
              Préparer votre visite depuis votre position ou un point choisi.
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Fermer l'itinéraire"
            className="cursor-pointer rounded-lg p-2 text-primary-strong transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary-strong"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-4 py-4 sm:px-5 sm:py-5 space-y-4">
          {/* Choix du mode */}
          <div className="flex items-center gap-3 border-b border-primary/10 pb-3">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Mode de déplacement
            </span>
            <div className="flex flex-1 gap-2 ml-4">
              {MODES.map((item) => {
                const active = mode === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setMode(item.value)}
                    aria-pressed={active}
                    className={`flex-1 cursor-pointer rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-primary-strong text-white border-primary-strong'
                        : 'border-primary/30 text-primary-strong hover:bg-secondary'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Carte */}
          <section className="relative">
            <ItineraireMap
              geometry={geometry}
              data={data}
              from={from}
              onFromChange={handleMapFromChange}
              className="h-[300px] sm:h-[400px]"
            />
            {loading && (
              <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg border border-primary/15 bg-white/90">
                <Compass className="h-6 w-6 animate-spin text-primary-strong" aria-hidden="true" />
                <span className="ml-2 text-sm text-gray-600">Calcul du trajet…</span>
              </div>
            )}
          </section>

          {/* États et messages */}
          {loading ? (
            <div className="rounded-xl border border-primary/20 bg-secondary p-4">
              <div className="flex items-start gap-3">
                <Compass className="mt-0.5 h-5 w-5 text-primary-strong" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium text-primary-strong">
                    {locating ? 'Localisation en cours…' : 'Calcul du trajet…'}
                  </p>
                  {locating && (
                    <p className="mt-1 text-xs text-gray-600">
                      Autorisez la localisation ou cliquez sur la carte pour choisir votre départ.
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : locationDenied && !from ? (
            <div className="rounded-xl border border-primary/20 bg-secondary p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 text-primary-strong" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium text-primary-strong">
                    Localisation refusée
                  </p>
                  <p className="mt-1 text-sm text-gray-700">
                    Cliquez sur la carte pour choisir votre point de départ.
                  </p>
                  <button
                    type="button"
                    onClick={handleRetryLocation}
                    className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-primary/30 px-3 py-1.5 text-sm font-medium text-primary-strong transition-colors hover:bg-secondary"
                  >
                    <Compass className="h-4 w-4" aria-hidden="true" />
                    Nouvelle demande de localisation
                  </button>
                </div>
              </div>
            </div>
          ) : hasError ? (
            <div className="rounded-xl border border-danger/20 bg-danger-soft p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 text-danger" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium text-danger">
                    Service de routage indisponible
                  </p>
                  <p className="mt-1 text-sm text-gray-700">{error}</p>
                  <button
                    type="button"
                    onClick={() => {
                      reset();
                      start(from, mode);
                    }}
                    className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-danger/30 px-3 py-1.5 text-sm font-medium text-danger transition-colors hover:bg-danger/50"
                  >
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    Réessayer
                  </button>
                </div>
              </div>
            </div>
          ) : data?.found === false ? (
            <div className="rounded-xl border border-primary/20 bg-secondary p-4">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 text-primary-strong" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium text-primary-strong">
                    Aucun itinéraire routier trouvé
                  </p>
                  <p className="mt-1 text-sm text-gray-700">
                    Aucun trajet routier n'existe entre ce point et la parcelle.
                    La distance à vol d'oiseau est affichée ci-dessous.
                  </p>
                </div>
              </div>
              {data.lastLeg && (
                <div className="mt-3 border-t border-primary/10 pt-3 text-xs text-gray-600">
                  Distance à vol d'oiseau : {formatDistance(data.lastLeg.distanceM)}
                  {' '}({formatDuration(data.lastLeg.durationS)} à pied).
                </div>
              )}
            </div>
          ) : data ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-primary/15 bg-secondary p-4">
                <div className="mb-1 flex items-baseline gap-1">
                  <span className="text-sm font-semibold text-primary-strong">
                    {distanceText}
                  </span>
                  <span className="text-xs text-gray-500">distance totale</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-sm font-semibold text-primary-strong">
                    {durationText}
                  </span>
                  <span className="text-xs text-gray-500">
                    durée estimée ({mode === 'foot' ? 'marche' : 'voiture'})
                  </span>
                </div>
                {data.lastLeg && (
                  <div className="mt-3 border-t border-primary/10 pt-3 text-xs text-gray-600">
                    Dernier tronçon à pied : {lastLegText}
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {/* Lien externe toujours disponible */}
          {googleUrl && from && (
            <a
              href={googleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-primary/20 bg-white px-4 py-2.5 text-sm font-semibold text-primary-strong transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Ouvrir dans Google Maps
            </a>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-primary/10 px-4 py-3 sm:px-5">
          <button type="button" onClick={close} className={SECONDARY_BUTTON}>
            Fermer
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
