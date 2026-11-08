import { Router } from "express";
import * as venteController from "../controllers/venteController.js";
import { requireRole } from "../middlewares/authMiddleware.js";
import { runVenteUpload } from "../middlewares/venteUpload.js";

const router = Router();

router.post("/preview", runVenteUpload, venteController.preview);
router.get("/", venteController.getAll);
router.get("/geometres", requireRole("ADMIN"), venteController.listGeometres);
router.patch(
  "/:id/geometre",
  requireRole("ADMIN"),
  venteController.assignGeometre
);
router.get("/:id/documents/:type", venteController.getDocument);
router.get("/:id", venteController.getOne);
router.post("/", runVenteUpload, venteController.create);

export default router;
