import { Router } from "express";
import { getDashboardStats } from "../controllers/manager.controller";
import { requireAuth } from "../middleware/auth";
import { authorizeRoles } from "../middleware/role";

const router = Router();

router.use(requireAuth);
router.use(authorizeRoles("manager"));

router.get("/dashboard", getDashboardStats);

export default router;