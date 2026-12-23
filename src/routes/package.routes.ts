
import { Router } from "express";
import {
  getPackages,
  getSinglePackage,
  createNewPackage,
  editPackage,
  changePackageStatus,
} from "../controllers/package.controller";

const router = Router();

router.get("/", getPackages);
router.post("/", createNewPackage);

router.get("/:id", getSinglePackage);
router.patch("/:id", editPackage);
router.patch("/:id/status", changePackageStatus);

export default router;
