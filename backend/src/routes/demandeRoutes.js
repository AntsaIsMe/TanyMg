/**
 * Routes des demandes de visite ou d'achat.
 */
import { Router } from "express";
import * as demandeController from "../controllers/demandeController.js";
import { requireRole } from "../middlewares/authMiddleware.js";

const router = Router();

router.post("/", requireRole("USER"), demandeController.create);
router.get("/", demandeController.getAll);
router.get("/:id", demandeController.getOne);

router.post("/:id/choisir", requireRole("USER"), demandeController.choisir);
router.post(
  "/:id/contre-proposition",
  requireRole("USER"),
  demandeController.contreProposition
);
router.post("/:id/refuser", requireRole("USER"), demandeController.refuser);
router.post(
  "/:id/annuler",
  requireRole("USER", "ADMIN"),
  demandeController.annuler
);

router.post("/:id/planifier", requireRole("ADMIN"), demandeController.planifier);
router.post(
  "/:id/confirmer-vente",
  requireRole("ADMIN"),
  demandeController.confirmerVente
);

export default router;
