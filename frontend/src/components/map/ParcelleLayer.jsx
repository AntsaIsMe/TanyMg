import { useEffect, useRef } from 'react';
import { GeoJSON } from 'react-leaflet';
import { formatPrice, formatSurface } from '../../utils/formatters';

const SELECTED_COLOR = '#179D75';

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

const styleSelected = (feature) => ({
  ...BASE_STYLE,
  color: SELECTED_COLOR,
  weight: 3,
  fillOpacity: 0.65,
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

  const createLink = (href, label, primary) => {
    const link = document.createElement('a');
    link.className = `parcelle-popup__btn${primary ? '' : ' parcelle-popup__btn--secondary'}`;
    link.textContent = label;
    link.href = href;
    link.style.display = 'block';
    link.style.marginTop = '8px';
    link.style.textAlign = 'center';
    link.style.padding = '6px 12px';
    link.style.borderRadius = '4px';
    link.style.textDecoration = 'none';
    link.style.fontSize = '0.85rem';
    link.style.fontWeight = '500';
    if (primary) {
      link.style.backgroundColor = '#179D75';
      link.style.color = 'white';
    } else {
      link.style.backgroundColor = 'white';
      link.style.color = '#0f6b4f';
      link.style.border = '1px solid #0f6b4f';
    }
    return link;
  };

  const btn = createLink(
    `/parcelle/${properties.numero_parcelle}`,
    'Voir détails',
    true
  );
  const itineraireBtn = createLink(
    `/parcelle/${properties.numero_parcelle}?itineraire=1`,
    'Itinéraire',
    false
  );

  container.append(statut, details, btn, itineraireBtn);
  return container;
};

/**
 * Affiche les parcelles en GeoJSON et colore chaque polygone avec la couleur
 * du statut fournie dans les propriétés de la feature.
 *
 * La parcelle sélectionnée par la recherche garde un contour accentué et son
 * popup s'ouvre sans déplacer la carte.
 */
const ParcelleLayer = ({ featureCollection, selectedCode }) => {
  const geoJsonRef = useRef(null);
  const selectedRef = useRef(selectedCode);

  useEffect(() => {
    selectedRef.current = selectedCode;
  }, [selectedCode]);

  useEffect(() => {
    const layer = geoJsonRef.current;
    if (!layer) return;

    layer.eachLayer((child) => {
      const feature = child.feature;
      if (!feature) return;

      const selected =
        feature.properties?.numero_parcelle === selectedCode;
      child.setStyle(selected ? styleSelected(feature) : styleFeature(feature));

      if (selected) {
        child.bringToFront();
        const bounds = child.getBounds?.();
        if (bounds?.isValid()) {
          child.openPopup(bounds.getCenter());
        }
      } else {
        child.closePopup();
      }
    });
  }, [selectedCode, featureCollection]);

  const onEachFeature = (feature, layer) => {
    layer.bindPopup(createPopupContent(feature), {
      className: 'parcelle-popup-wrapper',
      maxWidth: 260,
      autoPan: false,
    });

    layer.on({
      mouseover: () => {
        layer.setStyle({ weight: 3, fillOpacity: 0.7 });
        layer.bringToFront();
        layer.openPopup();
      },
      mouseout: () => {
        const selected =
          selectedRef.current === feature.properties.numero_parcelle;
        layer.setStyle(selected ? styleSelected(feature) : styleFeature(feature));
        if (selected) layer.bringToFront();
      },
    });
  };

  return (
    <GeoJSON
      ref={geoJsonRef}
      key={JSON.stringify(featureCollection)}
      data={featureCollection}
      style={styleFeature}
      onEachFeature={onEachFeature}
    />
  );
};

export default ParcelleLayer;
