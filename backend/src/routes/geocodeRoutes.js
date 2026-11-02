/**
 * Routes for geocoding operations.
 *
 * Literal paths are declared before any `/:id` route so they are never
 * swallowed by the parameterized ones.
 */
import { Router } from "express";
import * as geocodeController from "../controllers/geocodeController.js";

const router = Router();
router.get("/search", geocodeController.search);
router.get("/suggestions", geocodeController.suggestions);

export default router;
