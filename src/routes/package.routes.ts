
import { Router } from "express";
import {
  getPackages,
  getSinglePackage,
} from "../controllers/package.controller";

const router = Router();

router.get("/", getPackages);
router.get("/:id", getSinglePackage);

export default router;
