import pool from "../config/db.js";

const TRANSACTION_SELECT = `
  SELECT t.numero_transaction,
         t.code_transaction,
         t.numero_parcelle,
         t.numero_demande,
         t.prix_convenu,
         t.date_transaction,
         d.code_demande,
         d.type_demande,
         p.code_statut AS parcelle_code_statut,
         p.superficie_calculee_parcelle,
         a.nom_compte AS acheteur_nom_compte,
         v.nom_compte AS vendeur_nom_compte
    FROM transaction t
    JOIN demande d ON d.numero_demande = t.numero_demande
    JOIN parcelle p ON p.numero_parcelle = t.numero_parcelle
    JOIN compte a ON a.numero_compte = t.numero_acheteur
    JOIN compte v ON v.numero_compte = t.numero_vendeur
`;

function sendTransactionError(res, error) {
  console.error(error);
  return res.status(500).json({ error: "internal server error" });
}

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

export const getAll = async (req, res) => {
  try {
    const result = await pool.query(
      `${TRANSACTION_SELECT} ORDER BY t.date_transaction DESC, t.numero_transaction DESC`
    );
    return res.status(200).json({
      message: "transactions fetched successfully",
      data: result.rows,
    });
  } catch (error) {
    return sendTransactionError(res, error);
  }
};

export const getOne = async (req, res) => {
  try {
    const numero = parseId(req.params.id);
    if (!numero) {
      return res.status(400).json({ error: "Identifiant de transaction invalide." });
    }

    const result = await pool.query(
      `${TRANSACTION_SELECT} WHERE t.numero_transaction = $1`,
      [numero]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Transaction introuvable." });
    }

    return res.status(200).json({
      message: "transaction fetched successfully",
      data: result.rows[0],
    });
  } catch (error) {
    return sendTransactionError(res, error);
  }
};
