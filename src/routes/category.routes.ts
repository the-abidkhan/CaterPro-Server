
import { Router } from "express";
import {
  getCategories,
  addCategory,
  editCategory,
  changeCategoryStatus,
  removeCategory,
} from "../controllers/category.controller";
import { requireAuth } from "../middleware/auth";
import { authorizeRoles } from "../middleware/role";

const router = Router();

router.use(requireAuth);
router.use(authorizeRoles("admin"));

router.get("/", getCategories);
router.post("/", addCategory);
router.patch("/:id", editCategory);
router.patch("/:id/status", changeCategoryStatus);
router.delete("/:id", removeCategory);

export default router;
