import { Router } from "express";
import * as itineraireController from "../controllers/itineraireController.js";

const router = Router();

router.get("/", itineraireController.getAll);

export default router;
