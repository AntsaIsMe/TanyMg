/**
 * Routes de l'historique des ventes conclues, reservees a l'administration.
 */
import { Router } from "express";
import * as transactionController from "../controllers/transactionController.js";
import { requireRole } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/", requireRole("ADMIN"), transactionController.getAll);
router.get("/:id", requireRole("ADMIN"), transactionController.getOne);

export default router;
