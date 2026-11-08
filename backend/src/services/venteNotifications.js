import {
  NOTIFICATION_TYPES,
  creerNotification,
} from "./demandeNotifications.js";

/**
 * Previent tous les administrateurs qu'un dossier de vente attend une
 * affectation. Le dossier reste en `en_attente` tant qu'aucun geometre n'est
 * choisi.
 */
export async function notifierAdminsNouvelleVente(client, { numeroVente }) {
  const admins = await client.query(
    `SELECT numero_compte
       FROM compte
      WHERE code_role = 'ADMIN'
      ORDER BY created_at_compte ASC, numero_compte ASC`
  );

  const message = `Nouveau dossier de vente n° ${numeroVente} déposé. Affectez un géomètre pour lancer la vérification.`;

  for (const admin of admins.rows) {
    await creerNotification(client, {
      numeroCompte: admin.numero_compte,
      numeroVente,
      type: NOTIFICATION_TYPES.NOUVELLE_VENTE,
      message,
    });
  }

  return admins.rowCount;
}
