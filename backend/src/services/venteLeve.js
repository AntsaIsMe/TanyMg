import crypto from "node:crypto";
import { readPropertyString } from "./geojsonImport.js";

const REFERENCE_KEYS = [
  "numero_parcelle",
  "reference_parcelle",
  "reference",
  "ref",
  "lot",
  "num_lot",
  "layer",
  "entityhand",
];

const RANDOM_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const MAX_NUMERO_LENGTH = 30;
const MAX_ATTEMPTS = 20;

/** Retire accents et separateurs pour obtenir un code court et stable. */
export function normaliserCode(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function randomSuffix(length) {
  let suffix = "";
  for (let index = 0; index < length; index += 1) {
    suffix += RANDOM_ALPHABET[crypto.randomInt(RANDOM_ALPHABET.length)];
  }
  return suffix;
}

function tronquer(value, maxLength) {
  return value.slice(0, Math.max(0, maxLength));
}

function referenceDepuisProprietes(properties) {
  const raw = readPropertyString(properties, REFERENCE_KEYS);
  const normalized = normaliserCode(raw);
  return normalized ? tronquer(normalized, MAX_NUMERO_LENGTH) : null;
}

/**
 * Construit un numero de parcelle unique.
 *
 * Une reference presente dans le fichier est reprise. Si elle existe deja, un
 * suffixe aleatoire est ajoute. Sans reference, le numero part du fokontany.
 */
export async function genererNumeroParcelle(
  client,
  { properties, nomFokontany }
) {
  const reference = referenceDepuisProprietes(properties);
  const baseFokontany =
    normaliserCode(nomFokontany) || "FOKONTANY";

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    let candidat;

    if (reference) {
      const base = tronquer(reference, MAX_NUMERO_LENGTH - 5);
      candidat =
        attempt === 0
          ? base
          : `${base}-${randomSuffix(4)}`;
    } else {
      const base = tronquer(baseFokontany, MAX_NUMERO_LENGTH - 7);
      candidat = `${base}-${randomSuffix(6)}`;
    }

    const exists = await client.query(
      `SELECT 1 FROM parcelle WHERE numero_parcelle = $1`,
      [candidat]
    );

    if (exists.rowCount === 0) return candidat;
  }

  throw new Error(
    "Impossible de generer un numero de parcelle unique. Reessayez."
  );
}

/** Correspondance entre le statut foncier declare et l'enum de la parcelle. */
export function statutJuridiqueDepuisFoncier(statutFoncier) {
  if (statutFoncier === "titre_immacule") return "titre";
  if (statutFoncier === "cadastre") return "titre";
  if (statutFoncier === "non_titre_certificat") return "certificat_foncier";
  return "non_titre";
}
