
import { Router } from "express";
import {
  getPackages,
  getSinglePackage,
  createNewPackage,
  editPackage,
  changePackageStatus,
} from "../controllers/package.controller";
import { requireAuth } from "../middleware/auth";
import { authorizeRoles } from "../middleware/role";

const router = Router();

// Public package routes
router.get("/", getPackages);
router.get("/:id", getSinglePackage);

// Manager and Admin only
router.post(
  "/",
  requireAuth,
  authorizeRoles("manager", "admin"),
  createNewPackage
);

router.patch(
  "/:id",
  requireAuth,
  authorizeRoles("manager", "admin"),
  editPackage
);

router.patch(
  "/:id/status",
  requireAuth,
  authorizeRoles("manager", "admin"),
  changePackageStatus
);

export default router;
