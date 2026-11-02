import { useState } from 'react';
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

/**
 * OSMMap component integrates the OpenStreetMap view with search functionality
 * and the colored parcel layer.
 *
 * The map starts on the user's position when geolocation is granted, and falls
 * back to Vontovorona (where the demo parcelles are) otherwise. A search result
 * keeps priority over the initial position.
 *
 * @returns {JSX.Element} The map container and its overlays.
 */
const OSMMap = () => {
  const { center, zoom } = useMapState();
  const { location: userLocation } = useUserLocation();
  const [searchLocation, setSearchLocation] = useState(null);
  const { featureCollection, legend, total, loading, error, reload } =
    useParcelleMap();

  const empty = !loading && !error && total === 0;
  const focusLocation = searchLocation ?? userLocation;

  return (
    <div className="relative h-full w-full">
      <SearchBox onLocationFound={setSearchLocation} />
      <MapContainer
        center={center}
        zoom={zoom}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapController targetLocation={focusLocation} />
        <ParcelleLayer featureCollection={featureCollection} />
        <FitToParcelles
          featureCollection={featureCollection}
          userLocation={userLocation}
          fallbackCenter={center}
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
        onRetry={reload}
      />
    </div>
  );
};

export default OSMMap;
