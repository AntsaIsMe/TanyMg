import { MapContainer, TileLayer } from 'react-leaflet';
import { useMapState } from '../../hooks/useMapState';

const OSMMap = () => {
  const { center, zoom } = useMapState();

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
    </MapContainer>
  );
};

export default OSMMap;
