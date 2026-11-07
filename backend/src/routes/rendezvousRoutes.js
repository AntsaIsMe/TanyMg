/**
 * Routes des rendez-vous, reservees a l'administration.
 */
import { Router } from "express";
import * as rendezvousController from "../controllers/rendezvousController.js";
import { requireRole } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/", requireRole("ADMIN"), rendezvousController.getAll);
router.get("/:id", requireRole("ADMIN"), rendezvousController.getOne);
router.patch("/:id", requireRole("ADMIN"), rendezvousController.update);

export default router;
