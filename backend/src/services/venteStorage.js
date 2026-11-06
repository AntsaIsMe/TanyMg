import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const BACKEND_ROOT = path.resolve(__dirname, "..", "..");
export const UPLOADS_ROOT = path.join(BACKEND_ROOT, "uploads");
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
  await fs.unlink(absolutePath).catch(() => {});
}

export async function removeVenteDirectory(numeroVente) {
  const directory = path.join(VENTES_UPLOADS_ROOT, String(numeroVente));
  await fs.rm(directory, { recursive: true, force: true }).catch(() => {});
}

export function toRelativePath(absolutePath) {
  return path.relative(BACKEND_ROOT, absolutePath).split(path.sep).join("/");
}

/**
 * Resout un chemin stocke en base en verifiant qu'il reste sous `uploads/`.
 * Retourne `null` si le chemin sort du dossier autorise.
 */
export function resolveUploadPath(relativePath) {
  if (!relativePath || typeof relativePath !== "string") return null;

  const absolutePath = path.resolve(BACKEND_ROOT, relativePath);
  const uploadsPrefix = `${UPLOADS_ROOT}${path.sep}`;
  if (!absolutePath.startsWith(uploadsPrefix)) return null;

  return absolutePath;
}
