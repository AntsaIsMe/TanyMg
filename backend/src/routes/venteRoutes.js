import { Router } from "express";
import * as venteController from "../controllers/venteController.js";
import { runVenteLeveUpload } from "../middlewares/venteLeveUpload.js";
import { runVenteUpload } from "../middlewares/venteUpload.js";
import { pushToRemote } from "../services/uploadcare.js";
import { requireRole } from "../middlewares/authMiddleware.js";

const router = Router();

router.post("/preview", runVenteUpload, venteController.preview);
router.get("/", venteController.getAll);
router.get("/geometres", requireRole("ADMIN"), venteController.listGeometres);
router.patch(
  "/:id/geometre",
  requireRole("ADMIN"),
  venteController.assignGeometre
);
router.patch(
  "/:id/statut",
  requireRole("ADMIN"),
  venteController.updateVenteStatut
);
router.post(
  "/:id/leve",
  requireRole("GEOM"),
  runVenteLeveUpload,
  pushToRemote,
  venteController.uploadLeve
);
router.get("/:id/documents/:type", venteController.getDocument);
router.get("/:id", venteController.getOne);
router.post("/", runVenteUpload, pushToRemote, venteController.create);

export default router;
