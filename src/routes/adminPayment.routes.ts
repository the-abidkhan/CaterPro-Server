
import { Router } from "express";
import { getPayments } from "../controllers/adminPayment.controller";
import { requireAuth } from "../middleware/auth";
import { authorizeRoles } from "../middleware/role";

const router = Router();

router.use(requireAuth);
router.use(authorizeRoles("admin"));

router.get("/", getPayments);

export default router;
