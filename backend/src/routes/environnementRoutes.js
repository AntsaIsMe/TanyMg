/**
 * Routes for environnement operations.
 */
import { Router } from "express";
import * as environnementController from "../controllers/environnementController.js";

const router = Router();
router.get("/", environnementController.getAll);
router.get("/:id", environnementController.getOne);
router.post("/", environnementController.create);
router.put("/:id", environnementController.update);
router.delete("/:id", environnementController.remove);

export default router;
