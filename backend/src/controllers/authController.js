/**
 * Controller d'authentification des comptes.
 *
 * Le numéro de téléphone (`compte.telephone_compte`) est l'identifiant de
 * connexion. Le mot de passe est stocké hashé en bcrypt dans
 * `compte.password_compte` et comparé avec `bcrypt.compare`.
 */
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";

const COMPTE_COLUMNS =
  "numero_compte, nom_compte, telephone_compte, role_compte, created_at_compte";

const TELEPHONE_PATTERN = /^0\d{9}$/;

// Hash factice : garde un temps de reponse comparable quand le compte n'existe pas.
const DUMMY_HASH =
  "$2b$10$b/W/v2T98576p2g7dVPbpeF10iyymdzoe08cYTjML4I3LmNQoWPn.";

class AuthError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

function readTelephone(body) {
  const raw = body?.numero;
  const telephone = typeof raw === "string" ? raw.replace(/\s+/g, "") : "";

  if (!TELEPHONE_PATTERN.test(telephone)) {
    throw new AuthError(
      "Le numéro de téléphone est requis (10 chiffres, ex. 0344980505)."
    );
  }

  return telephone;
}

function readPassword(body) {
  const password = body?.password ?? body?.password_compte;

  if (typeof password !== "string" || password.length === 0) {
    throw new AuthError("Le mot de passe est requis.");
  }

  return password;
}

function signToken(compte) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new AuthError("JWT_SECRET n'est pas configuré côté serveur.", 500);
  }

  return jwt.sign(
    { sub: String(compte.numero_compte), role: compte.role_compte },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

function sendAuthError(res, error) {
  if (error instanceof AuthError) {
    return res.status(error.status).json({ error: error.message });
  }

  console.error(error);
  return res.status(500).json({ error: "internal server error" });
}

/**
 * POST /api/auth/login
 * Corps : { numero, password }
 */
export const login = async (req, res) => {
  try {
    const telephone = readTelephone(req.body);
    const password = readPassword(req.body);

    const result = await pool.query(
      `SELECT ${COMPTE_COLUMNS}, password_compte
         FROM compte
        WHERE telephone_compte = $1`,
      [telephone]
    );

    const compte = result.rows[0];
    const hash = compte?.password_compte || DUMMY_HASH;
    const passwordOk = await bcrypt.compare(password, hash);

    if (!compte || !passwordOk) {
      throw new AuthError("Numéro ou mot de passe incorrect.", 401);
    }

    const { password_compte, ...publicCompte } = compte;

    return res.status(200).json({
      message: "connexion réussie",
      data: {
        token: signToken(publicCompte),
        compte: publicCompte,
      },
    });
  } catch (error) {
    return sendAuthError(res, error);
  }
};

/**
 * GET /api/auth/me
 * Requiert l'en-tete Authorization: Bearer <token>.
 */
export const me = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT ${COMPTE_COLUMNS} FROM compte WHERE numero_compte = $1`,
      [req.auth.numero_compte]
    );

    if (result.rows.length === 0) {
      throw new AuthError("Compte introuvable.", 404);
    }

    return res.status(200).json({
      message: "compte récupéré",
      data: result.rows[0],
    });
  } catch (error) {
    return sendAuthError(res, error);
  }
};
