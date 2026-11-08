import path from "node:path";
import multer from "multer";
import { USE_REMOTE_STORAGE } from "../config/uploads.js";

export const MAX_VENTE_LEVE_FILE_SIZE = 20 * 1024 * 1024;

const LEVE_EXTENSIONS = new Set([".geojson", ".json", ".zip", ".rar"]);

const upload = multer({
  storage: USE_REMOTE_STORAGE ? multer.memoryStorage() : multer.memoryStorage(),
  limits: {
    fileSize: MAX_VENTE_LEVE_FILE_SIZE,
    files: 1,
    fields: 4,
  },
  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname || "").toLowerCase();

    if (file.fieldname !== "leve") {
      return cb(new Error(`Champ de fichier inattendu : ${file.fieldname}.`));
    }

    if (LEVE_EXTENSIONS.has(extension)) {
      return cb(null, true);
    }

    return cb(
      new Error(
        "Format du leve non supporte. Utilisez .geojson, .json, .zip ou .rar."
      )
    );
  },
});

const single = upload.single("leve");

/** Enveloppe multer pour renvoyer une erreur JSON dans tous les cas. */
export function runVenteLeveUpload(req, res, next) {
  single(req, res, (error) => {
    if (!error) return next();

    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        error: `Fichier trop volumineux (maximum ${MAX_VENTE_LEVE_FILE_SIZE / (1024 * 1024)} Mo).`,
      });
    }

    if (error.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({
        error: "Un seul fichier de leve est attendu dans le champ 'leve'.",
      });
    }

    return res.status(400).json({ error: error.message });
  });
}
