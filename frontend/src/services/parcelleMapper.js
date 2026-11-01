import { normalizeStatutColor } from './statutColor';

export const createEmptyFeatureCollection = () => ({
  type: 'FeatureCollection',
  features: [],
});

/**
 * Transforme les parcelles de l'API en GeoJSON consommable par Leaflet.
 * La couleur vient de `statut.couleur_statut`, avec repli neutre si le
 * statut est inconnu ou si l'API ne fournit pas encore la couleur.
 */
export const toFeatureCollection = (parcelles = [], statutMap = new Map()) => ({
  type: 'FeatureCollection',
  features: parcelles.map((parcelle) => {
    const statut = statutMap.get(parcelle.code_statut);

    return {
      type: 'Feature',
      id: parcelle.numero_parcelle,
      properties: {
        numero_parcelle: parcelle.numero_parcelle,
        code_statut: parcelle.code_statut,
        libelle_statut:
          parcelle.libelle_statut ??
          statut?.libelle_statut ??
          parcelle.code_statut ??
          'Inconnu',
        couleur_statut: normalizeStatutColor(
          parcelle.couleur_statut ?? statut?.couleur_statut
        ),
        superficie_calculee_parcelle:
          parcelle.superficie_calculee_parcelle,
        prix_parcelle: parcelle.prix_parcelle,
      },
      geometry: parcelle.geom_parcelle,
    };
  }),
});

/**
 * Construit les entrées de la légende à partir des parcelles réellement
 * affichées, avec leur nombre d'occurrences.
 */
export const buildLegend = (featureCollection) => {
  const parStatut = new Map();

  for (const feature of featureCollection?.features ?? []) {
    const { code_statut, libelle_statut, couleur_statut } = feature.properties;
    const entry = parStatut.get(code_statut) ?? {
      code_statut,
      libelle_statut,
      couleur_statut,
      count: 0,
    };

    entry.count += 1;
    parStatut.set(code_statut, entry);
  }

  return [...parStatut.values()].sort((a, b) =>
    a.libelle_statut.localeCompare(b.libelle_statut, 'fr')
  );
};
