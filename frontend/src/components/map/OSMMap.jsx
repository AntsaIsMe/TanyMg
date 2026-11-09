import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MapContainer, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import { useMapState } from '../../hooks/useMapState';
import { useParcelleMap } from '../../hooks/useParcelleMap';
import { useUserLocation } from '../../hooks/useUserLocation';
import SearchBox from './SearchBox';
import MapController from './MapController';
import ParcelleLayer from './ParcelleLayer';
import ItineraireModal from './ItineraireModal';
import ParcelleLegend from './ParcelleLegend';
import FitToParcelles from './FitToParcelles';
import MapNotice from './MapNotice';

const LAYERS = {
  plan: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, iBird, USDA, USGS, NASA, GeoNeticas'
  }
};

const AREA_LEVELS = new Set(['region', 'commune', 'fokontany']);

const toFocusTarget = (place) => {
  if (place.level !== 'lieu' && place.bbox) {
    return { type: 'bounds', bounds: place.bbox };
  }

  return {
    type: 'point',
    coords: place.coords,
    zoom: place.level === 'lieu' ? 16 : 15,
  };
};

const toSelection = (place) => {
  if (place.level === 'parcelle' && place.code) {
    return { kind: 'parcelle', code: place.code };
  }

  if (AREA_LEVELS.has(place.level) && place.code) {
    return {
      kind: 'area',
      area: { level: place.level, code: place.code, name: place.name },
    };
  }

  return null;
};

const toBoundsTarget = (feature) => {
  if (!feature?.geometry) return null;

  const bounds = L.geoJSON(feature).getBounds();
  if (!bounds.isValid()) return null;

  return {
    type: 'bounds',
    bounds: {
      minLat: bounds.getSouth(),
      minLon: bounds.getWest(),
      maxLat: bounds.getNorth(),
      maxLon: bounds.getEast(),
    },
    padding: [56, 56],
    maxZoom: 17,
  };
};

/**
 * OSMMap component integrates the OpenStreetMap view with search functionality
 * and the colored parcel layer.
 *
 * The map starts on the user's position when geolocation is granted, and falls
 * back to Vontovorona (where the demo parcelles are) otherwise. A search result
 * keeps priority over the initial position. Selecting an administrative area
 * also filters the displayed parcelles, and `?parcelle=<ref>` opens the map
 * directly on one parcel.
 *
 * @returns {JSX.Element} The map container and its overlays.
 */
const OSMMap = () => {
  const { center, zoom } = useMapState();
  const { location: userLocation } = useUserLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const parcelleCode = searchParams.get('parcelle')?.trim() || null;
  const [mapLayer, setMapLayer] = useState('plan');
  const [selection, setSelection] = useState(null);
  const [searchTarget, setSearchTarget] = useState(null);
  const [hiddenStatuts, setHiddenStatuts] = useState(() => new Set());
  const [itineraireParcelle, setItineraireParcelle] = useState(null);

  const handleItineraire = useCallback((feature) => {
    const geometry = feature?.geometry;
    let centre = null;

    if (geometry) {
      try {
        const bounds = L.geoJSON(geometry).getBounds();
        if (bounds.isValid()) {
          const point = bounds.getCenter();
          centre = { lat: point.lat, lon: point.lng };
        }
      } catch {
        centre = null;
      }
    }

    setItineraireParcelle({
      numero_parcelle: feature?.properties?.numero_parcelle ?? null,
      geometry,
      centre,
    });
  }, []);

  const clearParcelleParam = useCallback(() => {
    if (!searchParams.has('parcelle')) return;

    const params = new URLSearchParams(searchParams);
    params.delete('parcelle');
    setSearchParams(params, { replace: true });
  }, [searchParams, setSearchParams]);

  const activeArea = selection?.kind === 'area' ? selection.area : null;
  const selectedParcelleCode =
    selection?.kind === 'parcelle' ? selection.code : parcelleCode;

  const filters = useMemo(
    () => (activeArea ? { [activeArea.level]: activeArea.code } : {}),
    [activeArea]
  );

  const { featureCollection, legend, loading, error, reload } =
    useParcelleMap(filters);

  const selectedParcelleFeature = useMemo(() => {
    if (!parcelleCode) return null;

    return (
      featureCollection.features.find(
        (feature) =>
          feature.properties?.numero_parcelle === parcelleCode
      ) ?? null
    );
  }, [featureCollection, parcelleCode]);

  const parcelleTarget = useMemo(
    () => toBoundsTarget(selectedParcelleFeature),
    [selectedParcelleFeature]
  );

  const focusTarget = useMemo(
    () =>
      parcelleTarget ??
      searchTarget ??
      (userLocation
        ? { type: 'point', coords: userLocation, zoom: 15 }
        : null),
    [parcelleTarget, searchTarget, userLocation]
  );

  const visibleFeatureCollection = useMemo(() => {
    if (hiddenStatuts.size === 0) return featureCollection;

    return {
      ...featureCollection,
      features: featureCollection.features.filter(
        (feature) =>
          !hiddenStatuts.has(feature.properties?.code_statut)
      ),
    };
  }, [featureCollection, hiddenStatuts]);

  const visibleTotal = visibleFeatureCollection.features.length;
  const allHidden = legend.length > 0 && visibleTotal === 0;

  const handlePlaceSelected = (place) => {
    clearParcelleParam();
    setSearchTarget(toFocusTarget(place));
    setSelection(toSelection(place));
  };

  const handleClearParcelle = () => {
    clearParcelleParam();
    setSelection((current) =>
      current?.kind === 'parcelle' ? null : current
    );
  };

  const handleToggleStatut = (code) => {
    const hidingSelectedParcelle =
      Boolean(parcelleCode) &&
      !hiddenStatuts.has(code) &&
      selectedParcelleFeature?.properties.code_statut === code;

    setHiddenStatuts((current) => {
      const next = new Set(current);
      if (next.has(code)) {
        next.delete(code);
      } else {
        next.add(code);
      }
      return next;
    });

    if (hidingSelectedParcelle) handleClearParcelle();
  };

  const empty = !loading && !error && visibleTotal === 0;
  const parcelleMissing =
    Boolean(parcelleCode) &&
    !loading &&
    !error &&
    !selectedParcelleFeature;
  const emptyMessage = parcelleMissing
    ? "Cette parcelle n'a pas de contour affichable sur la carte."
    : allHidden
      ? 'Tous les statuts sont masqués. Réactivez un statut dans la légende.'
      : activeArea
        ? 'Aucune parcelle dans cette zone.'
        : undefined;

  return (
    <div className="relative isolate h-full w-full">
      <SearchBox
        onPlaceSelected={handlePlaceSelected}
        activeArea={activeArea}
        onClearArea={() => setSelection(null)}
      />
      <button
        onClick={() => setMapLayer(prev => prev === 'plan' ? 'satellite' : 'plan')}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[1000] max-sm:mb-12 px-4 py-2 bg-bg rounded-full shadow-md text-sm font-medium text-primary-strong border border-primary/20 transition-colors hover:bg-secondary"
      >
        {mapLayer === 'plan' ? 'Satellite View' : 'Plan View'}
      </button>
      <MapContainer
        center={center}
        zoom={zoom}
        className="h-full w-full relative bg-bg"
      >
        <TileLayer
          url={LAYERS[mapLayer].url}
          attribution={LAYERS[mapLayer].attribution}
        />
        <MapController target={focusTarget} />
        <ParcelleLayer
          featureCollection={visibleFeatureCollection}
          selectedCode={selectedParcelleCode}
          onItineraire={handleItineraire}
        />
        <FitToParcelles
          featureCollection={visibleFeatureCollection}
          userLocation={userLocation}
          fallbackCenter={center}
          disabled={Boolean(searchTarget) || Boolean(parcelleCode)}
        />
        <ParcelleLegend
          legend={legend}
          hiddenStatuts={hiddenStatuts}
          onToggleStatut={handleToggleStatut}
        />
      </MapContainer>
      <MapNotice
        loading={loading}
        error={error}
        empty={empty || parcelleMissing}
        emptyMessage={emptyMessage}
        onRetry={reload}
      />
      <ItineraireModal
        isOpen={Boolean(itineraireParcelle)}
        parcelle={itineraireParcelle}
        geometry={itineraireParcelle?.geometry}
        onClose={() => setItineraireParcelle(null)}
      />
    </div>
  );
};

export default OSMMap;
