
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

// Customer, Manager and Admin can create bookings.
// Customer name comes from the authenticated session.
router.post(
  "/",
  requireAuth,
  authorizeRoles("customer"),
  setAuthenticatedCustomer,
  createNewBooking
);

// Manager and Admin can view all bookings.
router.get(
  "/",
  requireAuth,
  authorizeRoles("manager", "admin"),
  getBookings
);

// Manager and Admin can view individual booking details.
router.get(
  "/:id",
  requireAuth,
  authorizeRoles("manager", "admin"),
  getSingleBooking
);

// Manager and Admin can manage booking status.
router.patch(
  "/:id/status",
  requireAuth,
  authorizeRoles("manager", "admin"),
  changeBookingStatus
);

// Manager and Admin can update event progress.
router.patch(
  "/:id/event-status",
  requireAuth,
  authorizeRoles("manager", "admin"),
  changeEventStatus
);

export default router;
