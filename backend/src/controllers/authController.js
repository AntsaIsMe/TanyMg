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
import {
  RegistrationError,
  registerCompte,
} from "../services/compteRegistration.js";
import {
  consumeInvitation,
  createInvitation,
  findValidInvitation,
} from "../services/invitationService.js";

const COMPTE_COLUMNS =
  "c.numero_compte, c.nom_compte, c.telephone_compte, c.code_role, r.libelle as role_compte, c.created_at_compte";

const TELEPHONE_PATTERN = /^0\d{9}$/;

/** Rôles qu'un visiteur peut choisir lui-même. ADMIN en est volontairement exclu. */
const PUBLIC_REGISTRATION_ROLES = new Set(["USER", "GEOM"]);

/** Rôles autorisés sur le flux d'invitation administrateur. */
const ADMIN_REGISTRATION_ROLES = new Set(["ADMIN"]);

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
    { sub: String(compte.numero_compte), role: compte.code_role },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

function sendAuthError(res, error) {
  if (error instanceof AuthError) {
    return res.status(error.status).json({ error: error.message });
  }

  if (error instanceof RegistrationError) {
    const payload = { error: error.message };
    if (error.redirect) payload.redirect = error.redirect;
    return res.status(error.status).json(payload);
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
 * POST /api/auth/register
 * Corps : multipart ou JSON
 *   { nom_compte, telephone_compte, password_compte, code_role, adresse? }
 *   plus `cin_recto` / `cin_verso` en multipart.
 *
 * Seuls les rôles USER et GEOM sont acceptés. Le compte est créé sans jeton :
 * le client redirige ensuite vers la connexion.
 */
export const register = async (req, res) => {
  try {
    const compte = await registerCompte({
      nom: req.body?.nom_compte,
      telephone: req.body?.telephone_compte ?? req.body?.numero,
      password: req.body?.password_compte ?? req.body?.password,
      codeRole: req.body?.code_role,
      adresse: req.body?.adresse,
      files: req.files,
      allowedRoles: PUBLIC_REGISTRATION_ROLES,
    });

    return res.status(201).json({
      message: "Compte créé avec succès",
      data: compte,
    });
  } catch (error) {
    return sendAuthError(res, error);
  }
};

/**
 * GET /api/auth/admin-invite/:token
 * Vérifie un lien d'invitation et renvoie l'administrateur qui l'a émis.
 */
export const validateAdminInvite = async (req, res) => {
  try {
    const invitation = await findValidInvitation(req.params.token);

    if (!invitation) {
      throw new AuthError("Invitation invalide ou expirée.", 401);
    }

    return res.status(200).json({
      message: "invitation valide",
      data: {
        idAdmin: invitation.id_admin,
        expiresAt: invitation.expires_at_admin,
      },
    });
  } catch (error) {
    return sendAuthError(res, error);
  }
};

/**
 * POST /api/auth/register-admin
 * Corps : multipart ou JSON
 *   { token, nom_compte, telephone_compte, password_compte, adresse? }
 *
 * Le rôle est forcé à ADMIN côté serveur et l'invitation est consommée dans la
 * même transaction que la création du compte.
 */
export const registerAdmin = async (req, res) => {
  try {
    const token = req.body?.token ?? req.body?.invite_token;

    if (!(await findValidInvitation(token))) {
      throw new AuthError("Invitation invalide ou expirée.", 401);
    }

    const compte = await registerCompte({
      nom: req.body?.nom_compte,
      telephone: req.body?.telephone_compte ?? req.body?.numero,
      password: req.body?.password_compte ?? req.body?.password,
      codeRole: "ADMIN",
      adresse: req.body?.adresse,
      files: req.files,
      allowedRoles: ADMIN_REGISTRATION_ROLES,
      insideTransaction: async (client) => {
        if (!(await consumeInvitation(client, token))) {
          throw new AuthError("Invitation invalide ou expirée.", 401);
        }
      },
    });

    return res.status(201).json({
      message: "Compte administrateur créé",
      data: compte,
    });
  } catch (error) {
    return sendAuthError(res, error);
  }
};

/**
 * POST /api/auth/admin-invites
 * Réservé aux administrateurs. Renvoie le lien à transmettre.
 */
export const createAdminInvite = async (req, res) => {
  try {
    const { token, expiresAt } = await createInvitation({
      idAdmin: req.auth.numero_compte,
    });

    return res.status(201).json({
      message: "invitation créée",
      data: {
        token,
        expiresAt,
        path: `/auth/admin?idadmin=${req.auth.numero_compte}&token=${token}`,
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
