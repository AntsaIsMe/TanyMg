import {
  createVente as apiCreateVente,
  getVentes as apiGetVentes,
  getVente as apiGetVente,
} from '../api/venteApi';

/**
 * Construit le FormData multipart attendu par POST /api/vente.
 * Les fichiers utilisent les noms de champs du backend.
 */
export const buildVenteFormData = (values, documents) => {
  const body = new FormData();

  // Seul le certificat de situation juridique est obligatoire ; les autres pièces
  // sont envoyées quand elles sont fournies.
  Object.entries(documents).forEach(([type, file]) => {
    if (file) body.append(`document_${type}`, file);
  });

  body.append('cin_vendeur', String(values.cin ?? ''));
  body.append('qualite_vendeur', values.qualite ?? '');
  body.append('code_region', values.regionId ?? '');
  body.append('code_commune', values.communeId ?? '');
  body.append('code_fokontany', values.fokontanyId ?? '');
  body.append('lieu_dit', values.lieuDit ?? '');

  body.append('prix_parcelle', String(values.prix ?? ''));
  body.append('superficie_declaree_parcelle', String(values.surfaceDeclaree ?? ''));
  body.append('statut_foncier', values.statutFoncier ?? '');
  body.append('duplicata_titre', String(values.duplicataTitre ?? false));

  body.append('engagement_honneur', String(values.engagements?.honneur ?? false));
  body.append('engagement_verification', String(values.engagements?.verification ?? false));
  body.append('engagement_presence', String(values.engagements?.presence ?? false));

  return body;
};

export const venteService = {
  buildVenteFormData,
  createVente: (payload) => apiCreateVente(payload),
  getVentes: (params) => apiGetVentes(params),
  getVente: (id) => apiGetVente(id),
};
