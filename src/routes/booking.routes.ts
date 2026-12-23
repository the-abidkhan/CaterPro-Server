
import { Router } from "express";
import {
  createNewBooking,
  getSingleBooking,
} from "../controllers/booking.controller";

const router = Router();

router.post("/", createNewBooking);
router.get("/:id", getSingleBooking);

export default router;
