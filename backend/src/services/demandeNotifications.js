export const NOTIFICATION_TYPES = {
  NOUVELLE_DEMANDE: "NOUVELLE_DEMANDE",
  CRENEAU_CONFIRME: "CRENEAU_CONFIRME",
  CONTRE_PROPOSITION: "CONTRE_PROPOSITION",
  DEMANDE_REFUSEE: "DEMANDE_REFUSEE",
  DEMANDE_ANNULEE: "DEMANDE_ANNULEE",
  DEMANDE_EXPIREE: "DEMANDE_EXPIREE",
  RDV_A_PLANIFIER: "RDV_A_PLANIFIER",
  RDV_MODIFIE: "RDV_MODIFIE",
  VENTE_CONFIRMEE: "VENTE_CONFIRMEE",
  DEMANDE_CLOTUREE: "DEMANDE_CLOTUREE",
  NOUVELLE_VENTE: "NOUVELLE_VENTE",
  VENTE_AFFECTEE: "VENTE_AFFECTEE",
  VENTE_LEVE_RECU: "VENTE_LEVE_RECU",
  VENTE_REFUSEE: "VENTE_REFUSEE",
  VENTE_APPROUVEE: "VENTE_APPROUVEE",
};

export async function creerNotification(
  client,
  { numeroCompte, numeroDemande = null, numeroVente = null, type, message }
) {
  if (!numeroCompte) return null;

  const result = await client.query(
    `INSERT INTO notification (
       numero_compte, numero_demande, numero_vente, type_notification, message_notification
     ) VALUES ($1, $2, $3, $4, $5)
     RETURNING numero_notification`,
    [numeroCompte, numeroDemande, numeroVente, type, message]
  );

  return result.rows[0].numero_notification;
}

export async function notifierParties(
  client,
  { numeroDemande, numeroAcheteur, numeroVendeur, type, message }
) {
  await creerNotification(client, {
    numeroCompte: numeroAcheteur,
    numeroDemande,
    type,
    message,
  });
  await creerNotification(client, {
    numeroCompte: numeroVendeur,
    numeroDemande,
    type,
    message,
  });
}
