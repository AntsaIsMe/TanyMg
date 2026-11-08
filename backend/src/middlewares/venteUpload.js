import path from "node:path";
import multer from "multer";
import { USE_REMOTE_STORAGE } from "../config/uploads.js";

export const MAX_VENTE_FILE_SIZE = 10 * 1024 * 1024;

const TERRAIN_EXTENSIONS = new Set([".geojson", ".json", ".js", ".zip", ".rar"]);
const DOCUMENT_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".gif", ".webp", ".pdf"]);
const DOCUMENT_FIELDS = new Set([
  "document_notoriete",
  "document_certificatSituationJuridique",
  "document_planTopographique",
  "document_photoTerrain",
  "document_copieCertificatFoncier",
  // Anciens champs conserves pour les clients existants.
  "cin_recto",
  "cin_verso",
]);

const storage = multer.memoryStorage();

const upload = multer({
  storage: USE_REMOTE_STORAGE ? multer.memoryStorage() : storage,
  limits: {
    fileSize: MAX_VENTE_FILE_SIZE,
    files: 5,
    fields: 24,
  },
  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname || "").toLowerCase();

    if (file.fieldname === "document_terrain") {
      if (TERRAIN_EXTENSIONS.has(extension)) {
        return cb(null, true);
      }
      return cb(
        new Error(
          "Format du document terrain non supporte. Utilisez .geojson, .json, .js, .zip ou .rar."
        )
      );
    }

    if (DOCUMENT_FIELDS.has(file.fieldname)) {
      const isImage = String(file.mimetype || "").startsWith("image/");
      const isPdf = file.mimetype === "application/pdf";
      if (DOCUMENT_EXTENSIONS.has(extension) && (isImage || isPdf)) {
        return cb(null, true);
      }
      return cb(
        new Error("Format de document non supporte. Utilisez une image ou un PDF.")
      );
    }

    return cb(new Error(`Champ de fichier inattendu : ${file.fieldname}.`));
  },
});

const fields = upload.fields([
  { name: "document_terrain", maxCount: 1 },
  { name: "document_notoriete", maxCount: 1 },
  { name: "document_certificatSituationJuridique", maxCount: 1 },
  { name: "document_planTopographique", maxCount: 1 },
  { name: "document_photoTerrain", maxCount: 1 },
  { name: "document_copieCertificatFoncier", maxCount: 1 },
  { name: "cin_recto", maxCount: 1 },
  { name: "cin_verso", maxCount: 1 },
]);

/**
 * Enveloppe multer pour renvoyer une erreur JSON dans tous les cas.
 */
export function runVenteUpload(req, res, next) {
  fields(req, res, (error) => {
    if (!error) return next();

    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        error: `Fichier trop volumineux (maximum ${MAX_VENTE_FILE_SIZE / (1024 * 1024)} Mo par fichier).`,
      });
    }

    if (error.code === "LIMIT_FILE_COUNT" || error.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({
        error:
          "Trop de fichiers envoyes. Quatre pieces obligatoires et une copie facultative sont attendues.",
      });
    }

    return res.status(400).json({ error: error.message });
  });
}
