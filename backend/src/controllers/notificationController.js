import pool from "../config/db.js";

const MAX_LIMIT = 100;

function sendNotificationError(res, error) {
  console.error(error);
  return res.status(500).json({ error: "internal server error" });
}

export const getAll = async (req, res) => {
  try {
    const limitValue = req.query.limit === undefined ? 50 : Number(req.query.limit);
    if (!Number.isInteger(limitValue) || limitValue < 1 || limitValue > MAX_LIMIT) {
      return res.status(400).json({ error: `limit doit etre un entier entre 1 et ${MAX_LIMIT}.` });
    }
    const unreadOnly = req.query.unread === "1" || req.query.unread === "true";

    const result = await pool.query(
      `SELECT n.numero_notification,
              n.numero_demande,
              n.numero_vente,
              n.canal_notification,
              n.type_notification,
              n.message_notification,
              n.envoye_at,
              n.lu_at,
              d.code_demande
         FROM notification n
         LEFT JOIN demande d ON d.numero_demande = n.numero_demande
        WHERE n.numero_compte = $1
          ${unreadOnly ? "AND n.lu_at IS NULL" : ""}
        ORDER BY (n.lu_at IS NULL) DESC, n.envoye_at DESC, n.numero_notification DESC
        LIMIT $2`,
      [req.auth.numero_compte, limitValue]
    );

    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS unread
         FROM notification
        WHERE numero_compte = $1 AND lu_at IS NULL`,
      [req.auth.numero_compte]
    );

    return res.status(200).json({
      message: "notifications fetched successfully",
      data: result.rows,
      meta: { unread: countResult.rows[0].unread },
    });
  } catch (error) {
    return sendNotificationError(res, error);
  }
};

export const update = async (req, res) => {
  try {
    const numero = Number(req.params.id);
    if (!Number.isInteger(numero) || numero <= 0) {
      return res.status(400).json({ error: "Identifiant de notification invalide." });
    }

    const result = await pool.query(
      `UPDATE notification
          SET lu_at = COALESCE(lu_at, now())
        WHERE numero_notification = $1
          AND numero_compte = $2
        RETURNING numero_notification, numero_demande, numero_vente,
                  canal_notification, type_notification, message_notification,
                  envoye_at, lu_at`,
      [numero, req.auth.numero_compte]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Notification introuvable." });
    }

    return res.status(200).json({
      message: "notification updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    return sendNotificationError(res, error);
  }
};
