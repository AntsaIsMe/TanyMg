import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import {
  UPLOADS_ROOT,
  resolveUploadPath,
  toRelativePath,
  isRemoteFile,
} from "../config/uploads.js";

export const VENTES_UPLOADS_ROOT = path.join(UPLOADS_ROOT, "ventes");

const EXTENSION_BY_MIME = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/gif": ".gif",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
};

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".gif", ".webp", ".pdf"]);

function extensionFor(file) {
  const originalExtension = path.extname(file.originalname || "").toLowerCase();
  if (ALLOWED_EXTENSIONS.has(originalExtension)) return originalExtension;
  return EXTENSION_BY_MIME[file.mimetype] || "";
}

/**
 * Ecrit un document de vente sous `uploads/ventes/<numero_vente>/`.
 * Le nom de fichier est genere : jamais le nom fourni par le client.
 */
export async function saveVenteDocument(file, numeroVente, typeDocument) {
  if (isRemoteFile(file.path)) {
    return {
      absolutePath: file.path,
      relativePath: file.path,
    };
  }

  const directory = path.join(VENTES_UPLOADS_ROOT, String(numeroVente));
  await fs.mkdir(directory, { recursive: true });

  const filename = `${typeDocument}-${crypto.randomUUID()}${extensionFor(file)}`;
  const absolutePath = path.join(directory, filename);
  await fs.writeFile(absolutePath, file.buffer);

  return {
    absolutePath,
    relativePath: toRelativePath(absolutePath),
  };
}

export async function removeVenteDocument(absolutePath) {
  if (!absolutePath) return;
  if (isRemoteFile(absolutePath)) return;
  await fs.unlink(absolutePath).catch(() => {});
}

export async function removeVenteDirectory(numeroVente) {
  const directory = path.join(VENTES_UPLOADS_ROOT, String(numeroVente));
  await fs.rm(directory, { recursive: true, force: true }).catch(() => {});
}

export { resolveUploadPath };
