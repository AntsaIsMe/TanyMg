import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import {
  COMPTES_UPLOADS_ROOT,
  resolveUploadPath,
  toRelativePath,
  isRemoteFile,
} from "../config/uploads.js";

const EXTENSION_BY_MIME = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
};

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".pdf"]);

function extensionFor(file) {
  const originalExtension = path.extname(file.originalname || "").toLowerCase();
  if (ALLOWED_EXTENSIONS.has(originalExtension)) return originalExtension;
  return EXTENSION_BY_MIME[file.mimetype] || "";
}

export async function saveCompteCin(file, numeroCompte, side) {
  if (isRemoteFile(file.path)) {
    return {
      absolutePath: file.path,
      relativePath: file.path,
    };
  }

  const directory = path.join(COMPTES_UPLOADS_ROOT, String(numeroCompte));
  await fs.mkdir(directory, { recursive: true });

  const filename = `${side}-${Date.now()}-${crypto.randomBytes(8).toString("hex")}${extensionFor(file)}`;
  const absolutePath = path.join(directory, filename);
  await fs.writeFile(absolutePath, file.buffer);

  return {
    absolutePath,
    relativePath: toRelativePath(absolutePath),
  };
}

export async function removeCompteCin(relativePath) {
  if (isRemoteFile(relativePath)) return;
  const absolutePath = resolveUploadPath(relativePath);
  if (!absolutePath) return;
  await fs.unlink(absolutePath).catch(() => {});
}

export async function removeCompteDirectory(numeroCompte) {
  const directory = path.join(COMPTES_UPLOADS_ROOT, String(numeroCompte));
  await fs.rm(directory, { recursive: true, force: true }).catch(() => {});
}
