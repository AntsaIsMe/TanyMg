import { useMemo, useState } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import { useMapState } from '../../hooks/useMapState';
import { useParcelleMap } from '../../hooks/useParcelleMap';
import { useUserLocation } from '../../hooks/useUserLocation';
import SearchBox from './SearchBox';
import MapController from './MapController';
import ParcelleLayer from './ParcelleLayer';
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

/**
 * OSMMap component integrates the OpenStreetMap view with search functionality
 * and the colored parcel layer.
 *
 * The map starts on the user's position when geolocation is granted, and falls
 * back to Vontovorona (where the demo parcelles are) otherwise. A search result
 * keeps priority over the initial position. Selecting an administrative area
 * also filters the displayed parcelles.
 *
 * @returns {JSX.Element} The map container and its overlays.
 */
const OSMMap = () => {
  const { center, zoom } = useMapState();
  const { location: userLocation } = useUserLocation();
  const [mapLayer, setMapLayer] = useState('plan');
  const [selection, setSelection] = useState(null);
  const [searchTarget, setSearchTarget] = useState(null);
  const focusTarget = useMemo(
    () =>
      searchTarget ??
      (userLocation
        ? { type: 'point', coords: userLocation, zoom: 13 }
        : null),
    [searchTarget, userLocation]
  );
  const activeArea = selection?.kind === 'area' ? selection.area : null;
  const selectedParcelleCode =
    selection?.kind === 'parcelle' ? selection.code : null;

  const filters = useMemo(
    () => (activeArea ? { [activeArea.level]: activeArea.code } : {}),
    [activeArea]
  );

  const { featureCollection, legend, total, loading, error, reload } =
    useParcelleMap(filters);

  const handlePlaceSelected = (place) => {
    setSearchTarget(toFocusTarget(place));
    setSelection(toSelection(place));
  };

  const empty = !loading && !error && total === 0;

  return (
    <div className="relative h-full w-full">
      <SearchBox
        onPlaceSelected={handlePlaceSelected}
        activeArea={activeArea}
        onClearArea={() => setSelection(null)}
      />
      <button
        onClick={() => setMapLayer(prev => prev === 'plan' ? 'satellite' : 'plan')}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[1000] px-4 py-2 bg-white dark:bg-slate-800 rounded-full shadow-md text-sm font-medium border transition-colors hover:bg-gray-50 dark:hover:bg-slate-700"
      >
        {mapLayer === 'plan' ? 'Satellite View' : 'Plan View'}
      </button>
      <MapContainer
        center={center}
        zoom={zoom}
        className="h-full w-full relative"
      >
        <TileLayer
          url={LAYERS[mapLayer].url}
          attribution={LAYERS[mapLayer].attribution}
        />
        <MapController target={focusTarget} />
        <ParcelleLayer
          featureCollection={featureCollection}
          selectedCode={selectedParcelleCode}
        />
        <FitToParcelles
          featureCollection={featureCollection}
          userLocation={userLocation}
          fallbackCenter={center}
          disabled={Boolean(searchTarget)}
        />
        <ParcelleLegend
          featureCollection={featureCollection}
          legend={legend}
          total={total}
        />
      </MapContainer>
      <MapNotice
        loading={loading}
        error={error}
        empty={empty}
        emptyMessage={
          activeArea ? 'Aucune parcelle dans cette zone.' : undefined
        }
        onRetry={reload}
      />
    </div>
  );
};

export default OSMMap;
