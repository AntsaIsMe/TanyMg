/**
 * Routes for parcelle operations.
 */
import { Router } from "express";
import * as parcelleController from "../controllers/parcelleController.js";

const router = Router();
router.get("/", parcelleController.getAll);
router.get("/list", parcelleController.getList);
router.get("/:id", parcelleController.getOne);
router.post("/", parcelleController.create);
router.put("/:id", parcelleController.update);
router.delete("/:id", parcelleController.remove);

export default router;
