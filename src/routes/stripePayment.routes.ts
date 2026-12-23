
import { Router } from "express";
import { startCheckout } from "../controllers/stripePayment.controller";
import { requireAuth } from "../middleware/auth";
import { authorizeRoles } from "../middleware/role";

const router = Router();

router.use(requireAuth);
router.use(authorizeRoles("customer"));

router.post("/checkout", startCheckout);

export default router;
