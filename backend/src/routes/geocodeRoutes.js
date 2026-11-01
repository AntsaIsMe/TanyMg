/**
 * Routes for geocoding operations.
 *
 * Placeholder scaffolded with nodibranch; the search endpoint is added in the
 * next commit, before the /:id style routes so it is not swallowed.
 */
import { Router } from "express";
import * as geocodeController from "../controllers/geocodeController.js";

const router = Router();
router.get("/", geocodeController.getAll);

export default router;
