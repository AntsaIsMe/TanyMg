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
import { discardSavedFiles, saveCinFiles } from "../services/compteCin.js";
import { removeCompteCin } from "../services/compteStorage.js";
import { resolveUploadPath, isRemoteFile } from "../config/uploads.js";
import {
  consumeInvitation,
  createInvitation,
  findValidInvitation,
} from "../services/invitationService.js";

const COMPTE_COLUMNS = `
  c.numero_compte,
  c.nom_compte,
  c.telephone_compte,
  c.code_role,
  r.libelle AS role_compte,
  c.adresse,
  c.cin_numero,
  c.verifie,
  (c.cin_recto IS NOT NULL AND c.cin_verso IS NOT NULL) AS cin_soumis,
  v.code_validation,
  COALESCE(v.statut, CASE WHEN c.verifie THEN 'valide' ELSE 'en_attente' END) AS statut_validation,
  v.commentaire AS commentaire_validation,
  CASE
    WHEN v.statut = 'valide' OR c.verifie THEN 'valide'
    WHEN v.statut = 'refuse' THEN 'refuse'
    WHEN c.cin_recto IS NOT NULL AND c.cin_verso IS NOT NULL THEN 'en_attente'
    ELSE 'non_verifie'
  END AS verification_statut,
  c.created_at_compte`;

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

function normalizeTelephone(value) {
  const digits =
    typeof value === "string" ? value.replace(/\D/g, "") : "";
  if (digits.startsWith("261")) return `0${digits.slice(3)}`;
  return digits;
}

function readTelephoneValue(value) {
  const telephone = normalizeTelephone(value);

  if (!TELEPHONE_PATTERN.test(telephone)) {
    throw new AuthError(
      "Le numéro de téléphone est requis (10 chiffres, ex. 0344980505)."
    );
  }

  return telephone;
}

function readTelephone(body) {
  return readTelephoneValue(body?.numero);
}

async function readPublicCompte(numeroCompte) {
  const result = await pool.query(
    `SELECT ${COMPTE_COLUMNS}
       FROM compte c
       JOIN role r ON c.code_role = r.code_role
       LEFT JOIN validation_compte v ON v.numero_compte = c.numero_compte
      WHERE c.numero_compte = $1`,
    [numeroCompte]
  );

  if (result.rows.length === 0) {
    throw new AuthError("Compte introuvable.", 404);
  }

  return result.rows[0];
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
         LEFT JOIN validation_compte v ON v.numero_compte = c.numero_compte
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
      cinNumero: req.body?.cin_numero,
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
      cinNumero: req.body?.cin_numero,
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
    const compte = await readPublicCompte(req.auth.numero_compte);

    return res.status(200).json({
      message: "compte récupéré",
      data: compte,
    });
  } catch (error) {
    return sendAuthError(res, error);
  }
};

/**
 * PATCH /api/auth/me/telephone
 * Corps : { telephone, password }
 *
 * Le mot de passe courant est exigé : le numéro sert d'identifiant de
 * connexion. Un même numéro peut porter plusieurs rôles, d'où le contrôle
 * d'unicité limité au rôle du compte.
 */
export const updateTelephone = async (req, res) => {
  try {
    const telephone = readTelephoneValue(
      req.body?.telephone ?? req.body?.numero
    );
    const password = readPassword(req.body);
    const numeroCompte = req.auth.numero_compte;

    const current = await pool.query(
      `SELECT telephone_compte, code_role, password_compte
         FROM compte
        WHERE numero_compte = $1`,
      [numeroCompte]
    );

    if (current.rows.length === 0) {
      throw new AuthError("Compte introuvable.", 404);
    }

    const compte = current.rows[0];

    if (!(await bcrypt.compare(password, compte.password_compte))) {
      throw new AuthError("Mot de passe incorrect.", 401);
    }

    if (compte.telephone_compte === telephone) {
      throw new AuthError("Le nouveau numéro est identique au numéro actuel.");
    }

    const duplicate = await pool.query(
      `SELECT 1
         FROM compte
        WHERE telephone_compte = $1
          AND code_role = $2
          AND numero_compte <> $3`,
      [telephone, compte.code_role, numeroCompte]
    );

    if (duplicate.rowCount > 0) {
      throw new AuthError(
        "Un compte avec ce numéro et ce rôle existe déjà.",
        409
      );
    }

    await pool.query(
      "UPDATE compte SET telephone_compte = $1 WHERE numero_compte = $2",
      [telephone, numeroCompte]
    );

    return res.status(200).json({
      message: "numéro mis à jour",
      data: await readPublicCompte(numeroCompte),
    });
  } catch (error) {
    return sendAuthError(res, error);
  }
};

/**
 * PATCH /api/auth/me/adresse
 * Corps : { adresse }
 */
export const updateAdresse = async (req, res) => {
  try {
    const rawAdresse = req.body?.adresse;
    const adresse =
      rawAdresse !== undefined && rawAdresse !== null
        ? String(rawAdresse).trim()
        : null;

    if (adresse && adresse.length > 255) {
      throw new AuthError("L'adresse ne peut pas dépasser 255 caractères.");
    }

    const numeroCompte = req.auth.numero_compte;
    await pool.query(
      "UPDATE compte SET adresse = $1 WHERE numero_compte = $2",
      [adresse || null, numeroCompte]
    );

    return res.status(200).json({
      message: "adresse mise à jour",
      data: await readPublicCompte(numeroCompte),
    });
  } catch (error) {
    return sendAuthError(res, error);
  }
};

/**
 * POST /api/auth/me/cin
 * Corps : multipart `cin_recto` + `cin_verso`.
 *
 * Remplace les pièces existantes tant que le compte n'est pas vérifié.
 * Le statut passe à « en attente » (fichiers présents, `verifie = false`).
 */
export const uploadCin = async (req, res) => {
  const numeroCompte = req.auth.numero_compte;
  let saved = null;
  let written = false;

  try {
    const current = await pool.query(
      `SELECT verifie, cin_recto, cin_verso
         FROM compte
        WHERE numero_compte = $1`,
      [numeroCompte]
    );

    if (current.rows.length === 0) {
      throw new AuthError("Compte introuvable.", 404);
    }

    if (current.rows[0].verifie) {
      throw new AuthError("Ce compte est déjà vérifié.", 409);
    }

    const recto = req.files?.cin_recto?.[0];
    const verso = req.files?.cin_verso?.[0];

    if (!recto || !verso) {
      throw new AuthError(
        "Les deux faces de la carte d'identité sont requises."
      );
    }

    saved = await saveCinFiles(req.files, numeroCompte);

    await pool.query(
      "UPDATE compte SET cin_recto = $1, cin_verso = $2 WHERE numero_compte = $3",
      [saved.recto, saved.verso, numeroCompte]
    );
    written = true;

    // Les anciennes pièces ne sont supprimées qu'après l'écriture en base.
    await Promise.all(
      [current.rows[0].cin_recto, current.rows[0].cin_verso]
        .filter(Boolean)
        .map((relativePath) => removeCompteCin(relativePath))
    );

    return res.status(200).json({
      message: "pièces d'identité envoyées",
      data: await readPublicCompte(numeroCompte),
    });
  } catch (error) {
    if (saved && !written) {
      await discardSavedFiles(saved.absolutePaths);
    }
    return sendAuthError(res, error);
  }
};

/**
 * GET /api/auth/comptes
 * Réservé aux administrateurs. Liste les comptes en attente de vérification.
 */
export const listPendingComptes = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT ${COMPTE_COLUMNS}
         FROM compte c
         JOIN role r ON c.code_role = r.code_role
         LEFT JOIN validation_compte v ON v.numero_compte = c.numero_compte
        WHERE (v.statut = 'en_attente' OR (v.statut IS NULL AND c.verifie = false))
          AND c.cin_recto IS NOT NULL
          AND c.cin_verso IS NOT NULL
        ORDER BY c.created_at_compte ASC`
    );

    return res.status(200).json({
      message: "comptes en attente récupérés",
      data: result.rows,
    });
  } catch (error) {
    return sendAuthError(res, error);
  }
};

/**
 * GET /api/auth/comptes/:id
 * Réservé aux administrateurs. Récupère le détail d'un compte.
 */
export const getCompteById = async (req, res) => {
  try {
    const compte = await readPublicCompte(req.params.id);
    return res.status(200).json({
      message: "compte récupéré",
      data: compte,
    });
  } catch (error) {
    return sendAuthError(res, error);
  }
};

/**
 * PATCH /api/auth/comptes/:id/verification
 * Corps : { verifie?: boolean, statut?: 'valide' | 'refuse', commentaire?: string }
 * Réservé aux administrateurs.
 */
export const setCompteVerification = async (req, res) => {
  try {
    let { verifie, statut, commentaire } = req.body ?? {};

    if (statut !== undefined) {
      if (statut !== "valide" && statut !== "refuse" && statut !== "en_attente") {
        throw new AuthError("Le statut doit valoir 'valide', 'refuse' ou 'en_attente'.");
      }
      verifie = statut === "valide";
    } else if (typeof verifie === "boolean") {
      statut = verifie ? "valide" : "refuse";
    } else {
      throw new AuthError("Le statut ('valide' | 'refuse') ou un booléen `verifie` est requis.");
    }

    if (verifie) {
      const pieces = await pool.query(
        `SELECT cin_recto, cin_verso
           FROM compte
          WHERE numero_compte = $1`,
        [req.params.id]
      );

      if (pieces.rows.length === 0) {
        throw new AuthError("Compte introuvable.", 404);
      }

      if (!pieces.rows[0].cin_recto || !pieces.rows[0].cin_verso) {
        throw new AuthError(
          "Les deux faces de la carte d'identité doivent être présentes.",
          409
        );
      }
    }

    const trimmedCommentaire =
      commentaire !== undefined && commentaire !== null
        ? String(commentaire).trim()
        : null;

    const result = await pool.query(
      "UPDATE compte SET verifie = $1 WHERE numero_compte = $2",
      [verifie, req.params.id]
    );

    if (result.rowCount === 0) {
      throw new AuthError("Compte introuvable.", 404);
    }

    await pool.query(
      `INSERT INTO validation_compte (numero_compte, statut, commentaire, updated_at)
       VALUES ($1, $2, $3, now())
       ON CONFLICT (numero_compte)
       DO UPDATE SET statut = EXCLUDED.statut, commentaire = EXCLUDED.commentaire, updated_at = now()`,
      [req.params.id, statut, trimmedCommentaire]
    );

    return res.status(200).json({
      message: statut === "valide" ? "compte validé" : "compte refusé",
      data: await readPublicCompte(req.params.id),
    });
  } catch (error) {
    return sendAuthError(res, error);
  }
};

/**
 * GET /api/auth/comptes/:id/cin/:side
 * Réservé aux administrateurs. `side` vaut `recto` ou `verso`.
 */
export const getCompteCin = async (req, res) => {
  try {
    const { side } = req.params;

    if (side !== "recto" && side !== "verso") {
      throw new AuthError("Face inconnue.", 404);
    }

    const result = await pool.query(
      `SELECT cin_recto, cin_verso
         FROM compte
        WHERE numero_compte = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      throw new AuthError("Compte introuvable.", 404);
    }

    const relativePath =
      side === "recto"
        ? result.rows[0].cin_recto
        : result.rows[0].cin_verso;

    if (!relativePath) {
      throw new AuthError("Pièce introuvable.", 404);
    }

    const absolutePath = resolveUploadPath(relativePath);

    if (isRemoteFile(relativePath)) return res.redirect(relativePath);

    if (!absolutePath) {
      throw new AuthError("Pièce introuvable.", 404);
    }

    return res.sendFile(absolutePath);
  } catch (error) {
    return sendAuthError(res, error);
  }
};
