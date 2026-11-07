import pool from "../config/db.js";
import { NOTIFICATION_TYPES, notifierParties } from "../services/demandeNotifications.js";
import { STATUTS_ACTIFS } from "../services/demandeService.js";

const INTERVAL_MS = 10 * 60 * 1000;

/**
 * Expire les demandes actives dont l'echeance est passee.
 * Utilise `SKIP LOCKED` pour tolerer plusieurs instances du backend.
 */
export async function runDemandeExpiration() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const expired = await client.query(
      `SELECT d.numero_demande, d.numero_acheteur, d.numero_vendeur
         FROM demande d
        WHERE d.code_statut_demande = ANY($1::text[])
          AND d.expire_at_demande IS NOT NULL
          AND d.expire_at_demande < now()
        FOR UPDATE OF d SKIP LOCKED`,
      [STATUTS_ACTIFS]
    );

    for (const row of expired.rows) {
      await client.query(
        `UPDATE demande
            SET code_statut_demande = 'expiree'
          WHERE numero_demande = $1`,
        [row.numero_demande]
      );
      await client.query(
        `UPDATE rendez_vous
            SET statut_rdv = 'annule'
          WHERE numero_demande = $1`,
        [row.numero_demande]
      );
      await notifierParties(client, {
        numeroDemande: row.numero_demande,
        numeroAcheteur: row.numero_acheteur,
        numeroVendeur: row.numero_vendeur,
        type: NOTIFICATION_TYPES.DEMANDE_EXPIREE,
        message: "La demande a expire. On vous contactera ulterieurement.",
      });
    }

    await client.query("COMMIT");
    return expired.rowCount;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

export function startDemandeExpiration() {
  const timer = setInterval(() => {
    runDemandeExpiration().catch((error) => {
      console.error("Echec de l'expiration des demandes :", error);
    });
  }, INTERVAL_MS);

  timer.unref();
  return timer;
}
