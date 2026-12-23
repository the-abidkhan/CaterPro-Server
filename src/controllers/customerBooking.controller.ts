
import { Request, Response, NextFunction } from "express";
import {
  getMyBookings,
  getMyBookingById,
  cancelMyBooking,
} from "../services/customerBooking.service";

const getMyBookingsList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const customerEmail = res.locals.user.email;

    const bookings = await getMyBookings(customerEmail);

    res.status(200).json({
      success: true,
      message: "Your bookings retrieved successfully",
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

const getMyBookingDetails = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id;
    const customerEmail = res.locals.user.email;

    if (typeof id !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
      return;
    }

    const booking = await getMyBookingById(id, customerEmail);

    if (!booking) {
      res.status(404).json({
        success: false,
        message: "Booking not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Booking details retrieved successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

const cancelMyBookingRequest = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id;
    const customerEmail = res.locals.user.email;

    if (typeof id !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
      return;
    }

    const booking = await cancelMyBooking(id, customerEmail);

    if (!booking) {
      res.status(400).json({
        success: false,
        message:
          "Booking not found, or only pending bookings can be cancelled.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Your booking has been cancelled successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

export {
  getMyBookingsList,
  getMyBookingDetails,
  cancelMyBookingRequest,
};
