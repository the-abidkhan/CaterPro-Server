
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
    const getQueryValue = (value: unknown): string => {
      return typeof value === "string" ? value : "";
    };

    const page = Number(getQueryValue(req.query.page)) || 1;
    const limit = Number(getQueryValue(req.query.limit)) || 10;
    const sortValue = getQueryValue(req.query.sort);

    const status = getQueryValue(req.query.status);
    const search = getQueryValue(req.query.search);
    const fromDate = getQueryValue(req.query.fromDate);
    const toDate = getQueryValue(req.query.toDate);

    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Rejected",
      "Cancelled",
    ];

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid page or limit. Limit must be between 1 and 100.",
      });
      return;
    }

    if (status && !allowedStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        message: "Invalid booking status filter",
      });
      return;
    }

    if (
      (fromDate && Number.isNaN(Date.parse(fromDate))) ||
      (toDate && Number.isNaN(Date.parse(toDate)))
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid date filter",
      });
      return;
    }

    if (fromDate && toDate && fromDate > toDate) {
      res.status(400).json({
        success: false,
        message: "fromDate cannot be later than toDate",
      });
      return;
    }

    const result = await getAllBookings({
      search,
      status,
      fromDate,
      toDate,
      page,
      limit,
      sort: sortValue === "oldest" ? "oldest" : "newest",
    });

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result.bookings,
      pagination: result.pagination,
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
