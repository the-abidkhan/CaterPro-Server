import { Router } from "express";
import {
  getPackages,
  getManagerPackageList,
  getSinglePackage,
  createNewPackage,
  editPackage,
  changePackageStatus,
  removePackage,
} from "../controllers/package.controller";
import { requireAuth } from "../middleware/auth";
import { authorizeRoles } from "../middleware/role";

const router = Router();

// Public package routes
router.get("/", getPackages);

// Manager's own packages
router.get(
  "/manage",
  requireAuth,
  authorizeRoles("manager"),
  getManagerPackageList
);

// Manager and Admin package management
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

router.delete(
  "/:id",
  requireAuth,
  authorizeRoles("manager", "admin"),
  removePackage
);

// Public single package route
router.get("/:id", getSinglePackage);

export default router;