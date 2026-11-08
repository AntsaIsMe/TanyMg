import {
  NOTIFICATION_TYPES,
  creerNotification,
} from "./demandeNotifications.js";

async function listerAdmins(client) {
  const admins = await client.query(
    `SELECT numero_compte
       FROM compte
      WHERE code_role = 'ADMIN'
      ORDER BY created_at_compte ASC, numero_compte ASC`
  );
  return admins.rows;
}

/**
 * Previent tous les administrateurs qu'un dossier de vente attend une
 * affectation. Le dossier reste en `en_attente` tant qu'aucun geometre n'est
 * choisi.
 */
export async function notifierAdminsNouvelleVente(client, { numeroVente }) {
  const admins = await listerAdmins(client);

  const message = `Nouveau dossier de vente n° ${numeroVente} déposé. Affectez un géomètre pour lancer la vérification.`;

  for (const admin of admins) {
    await creerNotification(client, {
      numeroCompte: admin.numero_compte,
      numeroVente,
      type: NOTIFICATION_TYPES.NOUVELLE_VENTE,
      message,
    });
  }

  return admins.length;
}

/** Previent le geometre choisi par l'administrateur. */
export async function notifierGeometreAffecte(
  client,
  { numeroVente, numeroGeometre }
) {
  return creerNotification(client, {
    numeroCompte: numeroGeometre,
    numeroVente,
    type: NOTIFICATION_TYPES.VENTE_AFFECTEE,
    message: `Le dossier de vente n° ${numeroVente} vous a été affecté. Consultez ses informations et envoyez le levé topographique.`,
  });
}

/** Previent les administrateurs qu'un leve est pret a etre examine. */
export async function notifierAdminsLeveRecu(
  client,
  { numeroVente, numeroParcelle }
) {
  const admins = await listerAdmins(client);
  const reference = numeroParcelle ? ` (${numeroParcelle})` : "";
  const message = `Le levé du dossier de vente n° ${numeroVente}${reference} est reçu. Vérifiez la parcelle puis approuvez ou refusez le dossier.`;

  for (const admin of admins) {
    await creerNotification(client, {
      numeroCompte: admin.numero_compte,
      numeroVente,
      type: NOTIFICATION_TYPES.VENTE_LEVE_RECU,
      message,
    });
  }

  return admins.length;
}

/** Previent le vendeur de la decision finale. */
export async function notifierVendeurDecision(
  client,
  { numeroVente, numeroCompte, statut, motif = null }
) {
  const approuvee = statut === "approuvee";
  const type = approuvee
    ? NOTIFICATION_TYPES.VENTE_APPROUVEE
    : NOTIFICATION_TYPES.VENTE_REFUSEE;
  const message = approuvee
    ? `Votre dossier de vente n° ${numeroVente} a été approuvé.`
    : `Votre dossier de vente n° ${numeroVente} a été refusé. Motif : ${motif}`;

  return creerNotification(client, {
    numeroCompte,
    numeroVente,
    type,
    message,
  });
}
