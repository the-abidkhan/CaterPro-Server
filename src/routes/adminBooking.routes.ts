
import { Router } from "express";
import {
  getBookings,
  getSingleBooking,
  changeBookingStatus,
  changeEventStatus,
} from "../controllers/booking.controller";
import { requireAuth } from "../middleware/auth";
import { authorizeRoles } from "../middleware/role";

const router = Router();

// Only authenticated Admin can access these routes.
router.use(requireAuth);
router.use(authorizeRoles("admin"));

router.get("/", getBookings);
router.get("/:id", getSingleBooking);
router.patch("/:id/status", changeBookingStatus);
router.patch("/:id/event-status", changeEventStatus);

export default router;
