
import { Request, Response, NextFunction } from "express";
import {
  createBooking,
  getBookingById,
} from "../services/booking.service";

const createNewBooking = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { customer, event, package: packageName, date, guests } = req.body;

    if (
      !customer ||
      !event ||
      !packageName ||
      !date ||
      !Number.isInteger(guests) ||
      guests <= 0
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide valid booking information",
      });
      return;
    }

    const booking = await createBooking({
      customer,
      event,
      package: packageName,
      date,
      guests,
    });

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

const getSingleBooking = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const bookingId = req.params.id;

    if (typeof bookingId !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
      return;
    }

    const booking = await getBookingById(bookingId);

    if (!booking) {
      res.status(404).json({
        success: false,
        message: "Booking not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Booking retrieved successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

export { createNewBooking, getSingleBooking };
