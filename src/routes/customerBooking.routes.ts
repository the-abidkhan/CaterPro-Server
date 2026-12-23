
import { Router } from "express";
import {
  getMyBookingsList,
  getMyBookingDetails,
  cancelMyBookingRequest,
} from "../controllers/customerBooking.controller";
import { requireAuth } from "../middleware/auth";
import { authorizeRoles } from "../middleware/role";

const router = Router();

// All routes require an authenticated customer.
router.use(requireAuth);
router.use(authorizeRoles("customer"));

router.get("/", getMyBookingsList);
router.get("/:id", getMyBookingDetails);
router.patch("/:id/cancel", cancelMyBookingRequest);

export default router;
