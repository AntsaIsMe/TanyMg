/**
 * Enregistrement des pièces d'identité (recto/verso) d'un compte.
 *
 * Les fichiers arrivent en mémoire via multer (`runCompteUpload`). Ils ne sont
 * écrits sur disque qu'une fois le compte inséré, puis référencés en base.
 */
import fs from "node:fs/promises";
import { saveCompteCin } from "./compteStorage.js";

/**
 * Supprime des fichiers déjà écrits. Utilisé pour ne pas laisser d'orphelins
 * quand la transaction échoue après l'enregistrement des pièces.
 *
 * @param {string[]} absolutePaths Chemins absolus à supprimer.
 * @returns {Promise<void>}
 */
export async function discardSavedFiles(absolutePaths) {
  for (const absolutePath of absolutePaths) {
    await fs.unlink(absolutePath).catch(() => {});
  }
}

/**
 * Écrit les pièces CIN présentes dans `req.files`.
 *
 * @param {object|undefined} files Objet `req.files` de multer.
 * @param {string} numeroCompte Identifiant du compte propriétaire.
 * @returns {Promise<{ recto: string|null, verso: string|null, absolutePaths: string[] }>}
 *   Chemins relatifs à stocker en base, plus les chemins absolus pour un
 *   éventuel nettoyage.
 */
export async function saveCinFiles(files, numeroCompte) {
  const saved = { recto: null, verso: null, absolutePaths: [] };

  try {
    for (const [side, field] of [
      ["recto", "cin_recto"],
      ["verso", "cin_verso"],
    ]) {
      const file = files?.[field]?.[0];
      if (!file) continue;

      const result = await saveCompteCin(file, numeroCompte, side);
      saved[side] = result.relativePath;
      saved.absolutePaths.push(result.absolutePath);
    }
    return saved;
  } catch (error) {
    await discardSavedFiles(saved.absolutePaths);
    throw error;
  }
}
