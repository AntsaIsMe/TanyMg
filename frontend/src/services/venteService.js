import {
  previewTerrain as apiPreviewTerrain,
  createVente as apiCreateVente,
  getVentes as apiGetVentes,
  getVente as apiGetVente,
} from '../api/venteApi';

/**
 * Construit le FormData multipart attendu par POST /api/vente.
 * Les fichiers utilisent les noms de champs du backend :
 * document_terrain, document_notoriete, document_cin_recto, document_cin_verso.
 */
export const buildVenteFormData = (values, terrainFile, documents) => {
  const body = new FormData();

  if (terrainFile) body.append('document_terrain', terrainFile);

  // Documents requis : notoriete, cin_recto, cin_verso
  ['notoriete', 'cin_recto', 'cin_verso'].forEach((type) => {
    const file = documents[type] ?? null;
    if (file) body.append(`document_${type}`, file);
  });

  body.append('feature_index', values.featureIndex ?? 0);
  body.append('prix_parcelle', String(values.prix ?? ''));
  body.append('superficie_declaree_parcelle', String(values.surfaceDeclaree ?? ''));
  body.append('statut_juridique_parcelle', values.statutJuridique ?? 'non_titre');
  body.append('methode_leve_parcelle', values.methodeLeve ?? 'digitalisation');
  if (values.referenceTitre) body.append('reference_titre_parcelle', values.referenceTitre);
  if (values.precisionCm) body.append('precision_cm_parcelle', String(values.precisionCm));
  if (values.dateLeve) body.append('date_leve_parcelle', values.dateLeve);
  body.append('litige_parcelle', String(values.litige ?? false));
  if (values.referenceParcelle) body.append('reference_parcelle', values.referenceParcelle);

  return body;
};

export const venteService = {
  buildVenteFormData,
  previewTerrain: apiPreviewTerrain,
  createVente: (payload) => apiCreateVente(payload),
  getVentes: (params) => apiGetVentes(params),
  getVente: (id) => apiGetVente(id),
};
