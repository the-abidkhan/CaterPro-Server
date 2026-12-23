
import { Router } from "express";
import {
  getUsers,
  changeUserRole,
  changeUserStatus,
} from "../controllers/adminUser.controller";
import { requireAuth } from "../middleware/auth";
import { authorizeRoles } from "../middleware/role";

const router = Router();

router.use(requireAuth);
router.use(authorizeRoles("admin"));

router.get("/", getUsers);
router.patch("/:id/role", changeUserRole);
router.patch("/:id/status", changeUserStatus);

export default router;
