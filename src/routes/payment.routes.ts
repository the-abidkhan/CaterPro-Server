
import { Router } from "express";
import {
  getMyPayments,
  getMyPaymentDetails,
} from "../controllers/payment.controller";
import { requireAuth } from "../middleware/auth";
import { authorizeRoles } from "../middleware/role";

const router = Router();

router.use(requireAuth);
router.use(authorizeRoles("customer"));

router.get("/", getMyPayments);
router.get("/:id", getMyPaymentDetails);

export default router;
