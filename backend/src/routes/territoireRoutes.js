/**
 * Routes for the administrative areas used by the parcelle filters.
 */
import { Router } from "express";
import * as territoireController from "../controllers/territoireController.js";

const router = Router();

router.get("/regions", territoireController.getRegions);
router.get("/communes", territoireController.getCommunes);
router.get("/fokontany", territoireController.getFokontany);

export default router;
