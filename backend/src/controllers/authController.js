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
  "c.numero_compte, c.nom_compte, c.telephone_compte, r.libelle as role_compte, c.created_at_compte";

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
      `SELECT ${COMPTE_COLUMNS}, c.password_compte
         FROM compte c
         JOIN role r ON c.code_role = r.code_role
        WHERE c.telephone_compte = $1`,
      [telephone]
    );

    // Un même numéro peut porter plusieurs rôles : on retient le compte dont
    // le mot de passe correspond. Sans compte, on compare quand même au hash
    // factice pour garder un temps de réponse comparable.
    let compte = null;
    for (const candidate of result.rows) {
      if (await bcrypt.compare(password, candidate.password_compte)) {
        compte = candidate;
        break;
      }
    }

    if (!compte) {
      if (result.rows.length === 0) {
        await bcrypt.compare(password, DUMMY_HASH);
      }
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
      `SELECT ${COMPTE_COLUMNS}
       FROM compte c
       JOIN role r ON c.code_role = r.code_role
       WHERE c.numero_compte = $1`,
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
