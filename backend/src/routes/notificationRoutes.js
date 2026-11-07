/**
 * Routes des notifications de l'utilisateur connecte.
 */
import { Router } from "express";
import * as notificationController from "../controllers/notificationController.js";

const router = Router();

router.get("/", notificationController.getAll);
router.patch("/:id", notificationController.update);

export default router;
