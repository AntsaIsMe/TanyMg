/**
 * Invitations à la création d'un compte administrateur.
 *
 * Un administrateur génère un jeton aléatoire ; seul son empreinte SHA-256 est
 * stockée. Le jeton est valable un temps limité et ne sert qu'une fois.
 */
import crypto from "node:crypto";
import pool from "../config/db.js";

/** Durée de validité par défaut d'une invitation, en heures. */
export const DEFAULT_INVITE_TTL_HOURS = 72;

/**
 * Calcule l'empreinte stockée en base.
 *
 * @param {string} token Jeton en clair.
 * @returns {string} Empreinte SHA-256 en hexadécimal.
 */
export const hashInviteToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

/**
 * Crée une invitation et renvoie son jeton en clair.
 *
 * @param {{ idAdmin: string, ttlHours?: number }} input
 * @returns {Promise<{ token: string, expiresAt: Date }>}
 */
export async function createInvitation({
  idAdmin,
  ttlHours = DEFAULT_INVITE_TTL_HOURS,
}) {
  const token = crypto.randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000);

  await pool.query(
    `INSERT INTO invitation_admin (id_admin, token_hash, expires_at_admin)
     VALUES ($1, $2, $3)`,
    [idAdmin, hashInviteToken(token), expiresAt]
  );

  return { token, expiresAt };
}

/**
 * Lit une invitation encore valable.
 *
 * @param {string} token Jeton en clair.
 * @returns {Promise<{ id_invitation: string, id_admin: string, expires_at_admin: Date }|null>}
 */
export async function findValidInvitation(token) {
  if (typeof token !== "string" || token.length < 20) return null;

  const result = await pool.query(
    `SELECT id_invitation, id_admin, expires_at_admin
       FROM invitation_admin
      WHERE token_hash = $1
        AND used_at_admin IS NULL
        AND expires_at_admin > now()`,
    [hashInviteToken(token)]
  );

  return result.rows[0] ?? null;
}

/**
 * Marque une invitation comme consommée, dans une transaction existante.
 *
 * La mise à jour conditionnelle garantit qu'une invitation ne peut pas servir
 * deux fois, même en cas de requêtes concurrentes.
 *
 * @param {{ query: Function }} client Client de transaction.
 * @param {string} token Jeton en clair.
 * @returns {Promise<boolean>} `true` si l'invitation a été consommée.
 */
export async function consumeInvitation(client, token) {
  const result = await client.query(
    `UPDATE invitation_admin
        SET used_at_admin = now()
      WHERE token_hash = $1
        AND used_at_admin IS NULL
        AND expires_at_admin > now()
      RETURNING id_invitation`,
    [hashInviteToken(token)]
  );

  return result.rowCount === 1;
}
