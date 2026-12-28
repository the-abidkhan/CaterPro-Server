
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
    const user = res.locals.user;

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
      managerId: user.role === "manager" ? user.id : undefined,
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
    const body = req.body || {};

    const customer =
      typeof body.customer === "string" ? body.customer.trim() : "";
    const event =
      typeof body.event === "string" ? body.event.trim() : "";
    const packageName =
      typeof body.package === "string" ? body.package.trim() : "";
    const date = typeof body.date === "string" ? body.date : "";
    const location =
      typeof body.location === "string" ? body.location.trim() : "";
    const guests = body.guests;
    const specialRequirements =
      typeof body.specialRequirements === "string"
        ? body.specialRequirements.trim()
        : "";

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    const parsedDate = new Date(`${date}T00:00:00.000Z`);

    const validDate =
      datePattern.test(date) &&
      !Number.isNaN(parsedDate.getTime()) &&
      parsedDate.toISOString().slice(0, 10) === date;

    if (
      !customer ||
      !event ||
      !packageName ||
      !location ||
      !validDate ||
      !Number.isInteger(guests) ||
      guests <= 0
    ) {
      res.status(400).json({
        success: false,
        message:
          "Please provide a valid customer, event, package, date, location and guest count.",
      });
      return;
    }

    if (
      customer.length > 100 ||
      event.length > 100 ||
      packageName.length > 100 ||
      location.length > 300 ||
      specialRequirements.length > 1000
    ) {
      res.status(400).json({
        success: false,
        message: "Booking information exceeds the allowed length.",
      });
      return;
    }

    const booking = await createBooking({
      customer,
      event,
      package: packageName,
      date,
      location,
      guests,
      specialRequirements,
    });

    res.status(201).json({
      success: true,
      message: "Booking request submitted successfully",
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
    const user = res.locals.user;

    if (typeof bookingId !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
      return;
    }

    const managerId =
      user.role === "manager" ? user.id : undefined;

    const booking = await getBookingById(bookingId, managerId);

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
    const { status } = req.body || {};
    const user = res.locals.user;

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

    const managerId =
      user.role === "manager" ? user.id : undefined;

    const existingBooking = await getBookingById(
      bookingId,
      managerId
    );

    if (!existingBooking) {
      res.status(404).json({
        success: false,
        message: "Booking not found",
      });
      return;
    }

    const allowedTransitions: Record<string, string[]> = {
      Pending: ["Confirmed", "Rejected", "Cancelled"],
      Confirmed: ["Cancelled"],
      Rejected: [],
      Cancelled: [],
    };

    if (!allowedTransitions[existingBooking.status]?.includes(status)) {
      res.status(400).json({
        success: false,
        message: `Booking cannot change from ${existingBooking.status} to ${status}`,
      });
      return;
    }

    if (
      status === "Cancelled" &&
      (existingBooking.eventStatus === "Completed" ||
        existingBooking.paymentStatus === "Paid")
    ) {
      res.status(400).json({
        success: false,
        message: "Completed or paid bookings cannot be cancelled.",
      });
      return;
    }

    const booking = await updateBookingStatus(
      bookingId,
      existingBooking.status,
      status,
      managerId
    );

    if (!booking) {
      res.status(409).json({
        success: false,
        message:
          "Booking status has changed. Refresh the booking and try again.",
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
    const { eventStatus } = req.body || {};
    const user = res.locals.user;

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

    const managerId =
      user.role === "manager" ? user.id : undefined;

    const existingBooking = await getBookingById(
      bookingId,
      managerId
    );

    if (!existingBooking || existingBooking.status !== "Confirmed") {
      res.status(404).json({
        success: false,
        message: "Confirmed booking not found",
      });
      return;
    }

    const eventStatusOrder: NonNullable<Booking["eventStatus"]>[] = [
      "Confirmed",
      "Preparation",
      "In Progress",
      "Completed",
    ];

    const currentIndex = existingBooking.eventStatus
      ? eventStatusOrder.indexOf(existingBooking.eventStatus)
      : -1;

    const nextIndex = eventStatusOrder.indexOf(eventStatus);

    if (nextIndex !== currentIndex + 1) {
      res.status(400).json({
        success: false,
        message: "Event status must follow the correct order.",
      });
      return;
    }

    const booking = await updateEventStatus(
      bookingId,
      existingBooking.eventStatus,
      eventStatus,
      managerId
    );

    if (!booking) {
      res.status(409).json({
        success: false,
        message:
          "Event status has changed. Refresh the booking and try again.",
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
