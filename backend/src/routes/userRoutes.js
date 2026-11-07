import { Router } from "express";
import * as userController from "../controllers/userController.js";
import { runCompteUpload } from "../middlewares/compteUpload.js";

const router = Router();

router.get("/", userController.getAll);
router.get("/:id", userController.getOne);
router.post("/", runCompteUpload, userController.create);
router.put("/:id", runCompteUpload, userController.update);
router.delete("/:id", userController.remove);

export default router;
