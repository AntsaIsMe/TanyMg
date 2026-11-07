/**
 * Routes d'authentification.
 *
 * Ce fichier est monté sans `requireAuth` global (voir `src/index.js`) : chaque
 * route protégée porte donc son propre middleware.
 */
import { Router } from "express";
import * as authController from "../controllers/authController.js";
import { runCompteUpload } from "../middlewares/compteUpload.js";
import { requireAuth, requireRole } from "../middlewares/authMiddleware.js";

const router = Router();

router.post("/login", authController.login);
router.post("/register", runCompteUpload, authController.register);
router.get("/admin-invite/:token", authController.validateAdminInvite);
router.post("/register-admin", runCompteUpload, authController.registerAdmin);
router.post(
  "/admin-invites",
  requireAuth,
  requireRole("ADMIN"),
  authController.createAdminInvite
);
router.get("/me", requireAuth, authController.me);
router.patch("/me/telephone", requireAuth, authController.updateTelephone);
router.patch("/me/adresse", requireAuth, authController.updateAdresse);
router.post(
  "/me/cin",
  requireAuth,
  runCompteUpload,
  authController.uploadCin
);
router.get(
  "/comptes",
  requireAuth,
  requireRole("ADMIN"),
  authController.listPendingComptes
);
router.get(
  "/comptes/:id",
  requireAuth,
  requireRole("ADMIN"),
  authController.getCompteById
);
router.patch(
  "/comptes/:id/verification",
  requireAuth,
  requireRole("ADMIN"),
  authController.setCompteVerification
);
router.get(
  "/comptes/:id/cin/:side",
  requireAuth,
  requireRole("ADMIN"),
  authController.getCompteCin
);

export default router;
