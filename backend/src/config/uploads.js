import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const BACKEND_ROOT = path.resolve(__dirname, "..", "..");

const configuredRoot = process.env.UPLOADS_DIR?.trim();

export const USE_REMOTE_STORAGE = process.env.NODE_ENV === "production";
export const isRemoteFile = (value) => typeof value === "string" && /^https?:\/\//i.test(value);

export const UPLOADS_ROOT = configuredRoot
  ? path.resolve(BACKEND_ROOT, configuredRoot)
  : path.join(BACKEND_ROOT, "uploads");

export const COMPTES_UPLOADS_ROOT = path.join(UPLOADS_ROOT, "comptes");

export function toRelativePath(absolutePath) {
  if (isRemoteFile(absolutePath)) return absolutePath;
  return path.relative(BACKEND_ROOT, absolutePath).split(path.sep).join("/");
}

/**
 * Resout un chemin stocke en base en verifiant qu'il reste sous `UPLOADS_ROOT`.
 * Retourne `null` si le chemin sort du dossier autorise.
 */
export function resolveUploadPath(relativePath) {
  if (!relativePath || typeof relativePath !== "string") return null;
  if (isRemoteFile(relativePath)) return null;

  const absolutePath = path.resolve(BACKEND_ROOT, relativePath);
  const uploadsPrefix = `${UPLOADS_ROOT}${path.sep}`;
  if (!absolutePath.startsWith(uploadsPrefix)) return null;

  return absolutePath;
}
