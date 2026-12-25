import { Router } from "express";
import {
  getBookings,
  createNewBooking,
  getSingleBooking,
  changeBookingStatus,
  changeEventStatus,
} from "../controllers/booking.controller";
import { requireAuth } from "../middleware/auth";
import {
  authorizeRoles,
  setAuthenticatedCustomer,
} from "../middleware/role";

const router = Router();

router.post(
  "/",
  requireAuth,
  authorizeRoles("customer"),
  setAuthenticatedCustomer,
  createNewBooking
);

router.get(
  "/",
  requireAuth,
  authorizeRoles("manager", "admin"),
  getBookings
);

router.get(
  "/:id",
  requireAuth,
  authorizeRoles("manager", "admin"),
  getSingleBooking
);

router.patch(
  "/:id/status",
  requireAuth,
  authorizeRoles("manager", "admin"),
  changeBookingStatus
);

router.patch(
  "/:id/event-status",
  requireAuth,
  authorizeRoles("manager", "admin"),
  changeEventStatus
);

export default router;