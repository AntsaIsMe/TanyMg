import { GeoJSON } from 'react-leaflet';
import { formatPrice, formatSurface } from '../../utils/formatters';

const BASE_STYLE = {
  color: '#ffffff',
  weight: 1.5,
  opacity: 0.9,
  fillOpacity: 0.45,
};

const styleFeature = (feature) => ({
  ...BASE_STYLE,
  fillColor: feature.properties.couleur_statut,
});

const addDetail = (list, label, value) => {
  const term = document.createElement('dt');
  term.textContent = label;

  const description = document.createElement('dd');
  description.textContent = value;

  list.append(term, description);
};

const createPopupContent = (feature) => {
  const { properties } = feature;
  const container = document.createElement('div');
  container.className = 'parcelle-popup';

  const title = document.createElement('strong');
  title.className = 'parcelle-popup__title';
  title.textContent = properties.numero_parcelle;
  container.appendChild(title);

  const statut = document.createElement('p');
  statut.className = 'parcelle-popup__statut';

  const dot = document.createElement('span');
  dot.className = 'parcelle-popup__dot';
  dot.style.backgroundColor = properties.couleur_statut;
  statut.appendChild(dot);
  statut.appendChild(document.createTextNode(properties.libelle_statut));

  const details = document.createElement('dl');
  details.className = 'parcelle-popup__details';
  addDetail(
    details,
    'Surface',
    formatSurface(properties.superficie_calculee_parcelle)
  );
  addDetail(details, 'Prix', formatPrice(properties.prix_parcelle));

  container.append(statut, details);
  return container;
};

const onEachFeature = (feature, layer) => {
  layer.bindPopup(createPopupContent(feature), {
    className: 'parcelle-popup-wrapper',
    maxWidth: 260,
  });

  layer.on({
    mouseover: () => {
      layer.setStyle({ weight: 3, fillOpacity: 0.7 });
      layer.bringToFront();
    },
    mouseout: () => layer.setStyle(styleFeature(feature)),
  });
};

/**
 * Affiche les parcelles en GeoJSON et colore chaque polygone avec la couleur
 * du statut fournie dans les propriétés de la feature.
 *
 * `react-leaflet` ne recrée pas la couche quand `data` change (il ne met à
 * jour que le style). La clé force donc un remount après chaque chargement.
 */
const ParcelleLayer = ({ featureCollection }) => (
  <GeoJSON
    key={JSON.stringify(featureCollection)}
    data={featureCollection}
    style={styleFeature}
    onEachFeature={onEachFeature}
  />
);

export default ParcelleLayer;
