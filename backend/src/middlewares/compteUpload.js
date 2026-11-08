import path from "node:path";
import multer from "multer";
import { USE_REMOTE_STORAGE } from "../config/uploads.js";

export const MAX_CIN_FILE_SIZE = 10 * 1024 * 1024;

const CIN_FIELDS = new Set(["cin_recto", "cin_verso"]);
const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".pdf"]);
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

const upload = multer({
  storage: USE_REMOTE_STORAGE ? multer.memoryStorage() : multer.memoryStorage(),
  limits: {
    fileSize: MAX_CIN_FILE_SIZE,
    files: 2,
    fields: 16,
  },
  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname || "").toLowerCase();

    if (!CIN_FIELDS.has(file.fieldname)) {
      return cb(new Error(`Champ de fichier inattendu : ${file.fieldname}.`));
    }

    if (
      ALLOWED_EXTENSIONS.has(extension) &&
      ALLOWED_MIME_TYPES.has(file.mimetype)
    ) {
      return cb(null, true);
    }

    return cb(
      new Error(
        "Format non supporte. Utilisez une image JPEG, PNG, WebP ou un PDF."
      )
    );
  },
});

const fields = upload.fields([
  { name: "cin_recto", maxCount: 1 },
  { name: "cin_verso", maxCount: 1 },
]);

export function runCompteUpload(req, res, next) {
  fields(req, res, (error) => {
    if (!error) return next();

    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        error: `Fichier trop volumineux (maximum ${MAX_CIN_FILE_SIZE / (1024 * 1024)} Mo par fichier).`,
      });
    }

    if (
      error.code === "LIMIT_FILE_COUNT" ||
      error.code === "LIMIT_UNEXPECTED_FILE" ||
      error.code === "LIMIT_FIELD_COUNT"
    ) {
      return res.status(400).json({
        error: "Trop de fichiers ou de champs envoyes (recto et verso au maximum).",
      });
    }

    return res.status(400).json({ error: error.message });
  });
}
