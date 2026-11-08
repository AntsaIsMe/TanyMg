/**
 * Regles de transition du dossier de vente et journal des actions.
 *
 * Workflow :
 *   en_attente -> geometre_affecte -> leve_recu -> approuvee / refusee
 */

export const VENTE_STATUTS = {
  EN_ATTENTE: "en_attente",
  GEOMETRE_AFFECTE: "geometre_affecte",
  LEVE_RECU: "leve_recu",
  APPROUVEE: "approuvee",
  REFUSEE: "refusee",
  TERMINEE: "terminee",
  CONCLUE: "conclue",
};

export const VENTE_STATUSES = new Set(Object.values(VENTE_STATUTS));

export const ASSIGNABLE_STATUSES = new Set([VENTE_STATUTS.EN_ATTENTE]);

export const LEVE_STATUSES = new Set([
  VENTE_STATUTS.GEOMETRE_AFFECTE,
  VENTE_STATUTS.LEVE_RECU,
]);

export const REFUSABLE_STATUSES = new Set([
  VENTE_STATUTS.EN_ATTENTE,
  VENTE_STATUTS.LEVE_RECU,
]);

export const APPROVABLE_STATUSES = new Set([VENTE_STATUTS.LEVE_RECU]);

export const HISTORIQUE_ACTIONS = {
  DEPOT: "depot",
  AFFECTATION: "affectation",
  LEVE: "leve",
  LEVE_CORRECTION: "leve_correction",
  REFUS: "refus",
  REFUS_AUTO: "refus_auto",
  APPROBATION: "approbation",
};

/**
 * Ajoute une ligne au journal du dossier. Le code de statut est conserve en
 * texte pour garder la trace meme si un statut est retire de `statut_vente`.
 */
export async function enregistrerHistorique(
  client,
  {
    numeroVente,
    numeroCompte = null,
    action,
    ancienStatut = null,
    nouveauStatut = null,
    motif = null,
  }
) {
  await client.query(
    `INSERT INTO vente_historique (
       numero_vente,
       numero_compte,
       action_historique,
       ancien_statut,
       nouveau_statut,
       motif_historique
     ) VALUES ($1, $2, $3, $4, $5, $6)`,
    [numeroVente, numeroCompte, action, ancienStatut, nouveauStatut, motif]
  );
}
