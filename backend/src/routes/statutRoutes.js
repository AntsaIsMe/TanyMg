/**
 * Routes for statut operations.
 */
import { Router } from "express";
import * as statutController from "../controllers/statutController.js";

const router = Router();
router.get("/", statutController.getAll);
router.get("/:id", statutController.getOne);
router.post("/", statutController.create);
router.put("/:id", statutController.update);
router.delete("/:id", statutController.remove);

export default router;
