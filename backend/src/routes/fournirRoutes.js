/**
 * Routes for fournir operations with composite keys.
 */
import { Router } from "express";
import * as fournirController from "../controllers/fournirController.js";

const router = Router();
router.get("/", fournirController.getAll);
router.get("/:numero_parcelle/:numero_environnement", fournirController.getOne);
router.post("/", fournirController.create);
router.put("/:numero_parcelle/:numero_environnement", fournirController.update);
router.delete("/:numero_parcelle/:numero_environnement", fournirController.remove);

export default router;
