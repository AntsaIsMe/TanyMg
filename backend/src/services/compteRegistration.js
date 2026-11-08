/**
 * Création d'un compte par auto-inscription.
 *
 * Ce module porte les règles métier de l'inscription (validation, unicité,
 * hachage, transaction). Il est appelé par `authController.register` et ne
 * dépend pas d'Express.
 */
import bcrypt from "bcrypt";
import pool from "../config/db.js";
import { discardSavedFiles, saveCinFiles } from "./compteCin.js";
import { COMPTE_COLUMNS } from "./compteView.js";

const TELEPHONE_PATTERN = /^0\d{9}$/;
const NOM_MIN_LENGTH = 2;
const NOM_MAX_LENGTH = 100;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 72;
const ADRESSE_MAX_LENGTH = 255;
const CIN_NUMERO_PATTERN = /^[0-9A-Z]{6,20}$/;

/**
 * Erreur métier de l'inscription, porteuse du statut HTTP à renvoyer.
 */
export class RegistrationError extends Error {
  /**
   * @param {string} message Message lisible par l'utilisateur.
   * @param {{ status?: number, redirect?: string }} [options]
   */
  constructor(message, { status = 400, redirect } = {}) {
    super(message);
    this.name = "RegistrationError";
    this.status = status;
    this.redirect = redirect;
  }
}

/**
 * Normalise un numéro saisi ("034 12 345 67", "+261341234567").
 *
 * @param {unknown} value Valeur brute reçue du client.
 * @returns {string} Dix chiffres, ou chaîne vide.
 */
function normalizeTelephone(value) {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (digits.startsWith("261")) return `0${digits.slice(3)}`;
  return digits;
}

function readNom(value) {
  const nom = String(value ?? "").trim();
  if (nom.length < NOM_MIN_LENGTH || nom.length > NOM_MAX_LENGTH) {
    throw new RegistrationError(
      `Le nom doit contenir entre ${NOM_MIN_LENGTH} et ${NOM_MAX_LENGTH} caractères.`
    );
  }
  return nom;
}

function readTelephone(value) {
  const telephone = normalizeTelephone(value);
  if (!TELEPHONE_PATTERN.test(telephone)) {
    throw new RegistrationError(
      "Le numéro de téléphone est requis (10 chiffres, ex. 0344980505)."
    );
  }
  return telephone;
}

function readPassword(value) {
  if (typeof value !== "string") {
    throw new RegistrationError("Le mot de passe est requis.");
  }
  if (
    value.length < PASSWORD_MIN_LENGTH ||
    value.length > PASSWORD_MAX_LENGTH
  ) {
    throw new RegistrationError(
      `Le mot de passe doit contenir entre ${PASSWORD_MIN_LENGTH} et ${PASSWORD_MAX_LENGTH} caractères.`
    );
  }
  return value;
}

function readCinNumero(value) {
  if (value === undefined || value === null) return null;
  const cinNumero = String(value).replace(/[\s-]/g, "").toUpperCase();
  if (!cinNumero) return null;
  if (!CIN_NUMERO_PATTERN.test(cinNumero)) {
    throw new RegistrationError(
      "Le numéro CIN doit contenir entre 6 et 20 chiffres ou lettres."
    );
  }
  return cinNumero;
}

function readCinFiles(files) {
  return {
    recto: files?.cin_recto?.[0] ?? null,
    verso: files?.cin_verso?.[0] ?? null,
  };
}

/**
 * Le CIN est facultatif, mais dès qu'un des trois éléments est renseigné,
 * le numéro et les deux faces doivent l'être aussi.
 */
function hasCompleteCin(cinNumero, files) {
  const started = Boolean(cinNumero || files.recto || files.verso);
  if (!started) return false;

  if (!cinNumero || !files.recto || !files.verso) {
    throw new RegistrationError(
      "Renseignez le numéro CIN et les deux faces de la carte, ou laissez les trois champs vides."
    );
  }

  return true;
}

function readAdresse(value) {
  if (value === undefined || value === null) return null;
  const adresse = String(value).trim();
  if (!adresse) return null;
  if (adresse.length > ADRESSE_MAX_LENGTH) {
    throw new RegistrationError(
      `L'adresse ne peut pas dépasser ${ADRESSE_MAX_LENGTH} caractères.`
    );
  }
  return adresse;
}

function readRole(value, allowedRoles) {
  const role = typeof value === "string" ? value.trim().toUpperCase() : "";
  if (!allowedRoles.has(role)) {
    throw new RegistrationError("Le rôle demandé n'est pas autorisé.");
  }
  return role;
}

/**
 * Vérifie qu'aucun compte du même numéro ne partage déjà ce mot de passe.
 * Dans ce cas l'utilisateur est invité à se connecter au compte existant.
 *
 * @param {string} telephone
 * @param {string} password
 * @returns {Promise<void>}
 */
async function assertPasswordIsFree(telephone, password) {
  const result = await pool.query(
    "SELECT password_compte FROM compte WHERE telephone_compte = $1",
    [telephone]
  );

  for (const account of result.rows) {
    if (await bcrypt.compare(password, account.password_compte)) {
      throw new RegistrationError(
        "Ce mot de passe est déjà utilisé pour ce numéro. Connectez-vous plutôt.",
        { status: 409, redirect: "/login" }
      );
    }
  }
}

/**
 * Recharge le compte créé avec le libellé de son rôle, sans le mot de passe.
 *
 * @param {{ query: Function }} client Client de transaction.
 * @param {string} numeroCompte
 * @returns {Promise<object>}
 */
async function readPublicCompte(client, numeroCompte) {
  const result = await client.query(
    `SELECT ${COMPTE_COLUMNS}
       FROM compte c
       JOIN role r ON c.code_role = r.code_role
       LEFT JOIN validation_compte v ON v.numero_compte = c.numero_compte
      WHERE c.numero_compte = $1`,
    [numeroCompte]
  );
  return result.rows[0];
}

/**
 * Crée un compte dont le rôle est limité aux rôles publics fournis.
 *
 * @param {object} input
 * @param {unknown} input.nom Nom complet.
 * @param {unknown} input.telephone Numéro de téléphone malgache.
 * @param {unknown} input.password Mot de passe en clair.
 * @param {unknown} input.codeRole Code de rôle demandé.
 * @param {unknown} [input.adresse] Adresse postale facultative.
 * @param {object} [input.files] Pièces CIN éventuelles (`req.files`).
 * @param {Set<string>} input.allowedRoles Rôles autorisés pour ce flux.
 * @param {(client: object, numeroCompte: string) => Promise<void>} [input.insideTransaction]
 *   Étape supplémentaire exécutée dans la transaction, avant le COMMIT.
 * @returns {Promise<object>} Compte public créé (sans `password_compte`).
 */
export async function registerCompte({
  nom,
  telephone,
  password,
  codeRole,
  adresse,
  cinNumero,
  files,
  allowedRoles,
  insideTransaction,
}) {
  const values = {
    nom: readNom(nom),
    telephone: readTelephone(telephone),
    password: readPassword(password),
    codeRole: readRole(codeRole, allowedRoles),
    adresse: readAdresse(adresse),
    cinNumero: readCinNumero(cinNumero),
  };

  const cinFiles = readCinFiles(files);
  const cinComplete = hasCompleteCin(values.cinNumero, cinFiles);

  const duplicate = await pool.query(
    "SELECT 1 FROM compte WHERE telephone_compte = $1 AND code_role = $2",
    [values.telephone, values.codeRole]
  );

  if (duplicate.rowCount > 0) {
    throw new RegistrationError(
      "Un compte avec ce numéro et ce rôle existe déjà.",
      { status: 409 }
    );
  }

  await assertPasswordIsFree(values.telephone, values.password);

  const hash = await bcrypt.hash(values.password, 10);

  let client;
  let saved = null;
  let committed = false;

  try {
    client = await pool.connect();
    await client.query("BEGIN");

    const inserted = await client.query(
      `INSERT INTO compte (nom_compte, telephone_compte, password_compte, code_role, adresse, cin_numero)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING numero_compte`,
      [
        values.nom,
        values.telephone,
        hash,
        values.codeRole,
        values.adresse,
        values.cinNumero,
      ]
    );

    const { numero_compte: numeroCompte } = inserted.rows[0];

    saved = await saveCinFiles(files, numeroCompte);

    if (saved.recto || saved.verso) {
      await client.query(
        "UPDATE compte SET cin_recto = $1, cin_verso = $2 WHERE numero_compte = $3",
        [saved.recto, saved.verso, numeroCompte]
      );
    }

    if (cinComplete) {
      await client.query(
        `INSERT INTO validation_compte (numero_compte, statut) VALUES ($1, 'en_attente') ON CONFLICT DO NOTHING`,
        [numeroCompte]
      );
    }

    const compte = await readPublicCompte(client, numeroCompte);

    if (insideTransaction) {
      await insideTransaction(client, numeroCompte);
    }

    await client.query("COMMIT");
    committed = true;

    return compte;
  } catch (error) {
    if (client) {
      await client.query("ROLLBACK").catch(() => {});
    }
    if (!committed && saved) {
      await discardSavedFiles(saved.absolutePaths);
    }
    throw error;
  } finally {
    client?.release();
  }
}
