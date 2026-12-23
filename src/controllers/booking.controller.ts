
import { Request, Response, NextFunction } from "express";
import {
  getAllBookings,
  createBooking,
  getBookingById,
  updateBookingStatus,
  updateEventStatus,
} from "../services/booking.service";
import { Booking } from "../types/booking";

const getBookings = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const bookings = await getAllBookings();

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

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

const changeBookingStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const bookingId = req.params.id;
    const { status } = req.body;

    const allowedStatuses: Booking["status"][] = [
      "Pending",
      "Confirmed",
      "Rejected",
      "Cancelled",
    ];

    if (typeof bookingId !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
      return;
    }

    if (!allowedStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        message: "Invalid booking status",
      });
      return;
    }

    const booking = await updateBookingStatus(bookingId, status);

    if (!booking) {
      res.status(404).json({
        success: false,
        message: "Booking not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Booking status updated successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

const changeEventStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const bookingId = req.params.id;
    const { eventStatus } = req.body;

    const allowedStatuses: NonNullable<Booking["eventStatus"]>[] = [
      "Confirmed",
      "Preparation",
      "In Progress",
      "Completed",
    ];

    if (typeof bookingId !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
      return;
    }

    if (!allowedStatuses.includes(eventStatus)) {
      res.status(400).json({
        success: false,
        message: "Invalid event status",
      });
      return;
    }

    const booking = await updateEventStatus(bookingId, eventStatus);

    if (!booking) {
      res.status(404).json({
        success: false,
        message: "Confirmed booking not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Event status updated successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

export {
  getBookings,
  createNewBooking,
  getSingleBooking,
  changeBookingStatus,
  changeEventStatus,
};
