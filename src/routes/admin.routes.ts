
import { Router } from "express";
import { getDashboardStats } from "../controllers/admin.controller";
import { getAdminRecentActivities } from "../controllers/adminActivity.controller";
import { requireAuth } from "../middleware/auth";
import { authorizeRoles } from "../middleware/role";

const router = Router();

router.use(requireAuth);
router.use(authorizeRoles("admin"));

router.get("/dashboard", getDashboardStats);
router.get("/recent-activities", getAdminRecentActivities);

export default router;
