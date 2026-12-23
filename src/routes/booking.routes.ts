
import { Router } from "express";
import {
  getBookings,
  createNewBooking,
  getSingleBooking,
  changeBookingStatus,
  changeEventStatus,
} from "../controllers/booking.controller";

const router = Router();

router.get("/", getBookings);
router.post("/", createNewBooking);

router.get("/:id", getSingleBooking);
router.patch("/:id/status", changeBookingStatus);
router.patch("/:id/event-status", changeEventStatus);

export default router;
