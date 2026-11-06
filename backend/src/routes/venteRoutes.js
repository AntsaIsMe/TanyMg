import { Router } from "express";
import * as venteController from "../controllers/venteController.js";
import { runVenteUpload } from "../middlewares/venteUpload.js";

const router = Router();

router.post("/preview", runVenteUpload, venteController.preview);
router.get("/", venteController.getAll);
router.get("/:id/documents/:type", venteController.getDocument);
router.get("/:id", venteController.getOne);
router.post("/", runVenteUpload, venteController.create);

export default router;
