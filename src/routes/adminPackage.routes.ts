
import { Router } from "express";
import { getAdminPackages } from "../controllers/adminPackage.controller";
import {
  createNewPackage,
  editPackage,
  changePackageStatus,
} from "../controllers/package.controller";
import { requireAuth } from "../middleware/auth";
import { authorizeRoles } from "../middleware/role";

const router = Router();

router.use(requireAuth);
router.use(authorizeRoles("admin"));

router.get("/", getAdminPackages);
router.post("/", createNewPackage);
router.patch("/:id", editPackage);
router.patch("/:id/status", changePackageStatus);

export default router;
