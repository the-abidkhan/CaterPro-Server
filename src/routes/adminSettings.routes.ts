
import { Router } from "express";
import {
  getSettings,
  updateSettings,
} from "../controllers/adminSettings.controller";
import { requireAuth } from "../middleware/auth";
import { authorizeRoles } from "../middleware/role";

const router = Router();

router.use(requireAuth);
router.use(authorizeRoles("admin"));

router.get("/", getSettings);
router.patch("/", updateSettings);

export default router;
