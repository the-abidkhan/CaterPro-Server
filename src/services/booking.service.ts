
import { getDB } from "../config/database";
import { Booking } from "../types/booking";

type CreateBookingData = {
  customer: string;
  event: string;
  package: string;
  date: string;
  location: string;
  guests: number;
  specialRequirements?: string;
};

type BookingQuery = {
  search?: string;
  status?: string;
  fromDate?: string;
  toDate?: string;
  page: number;
  limit: number;
  sort: "newest" | "oldest";
  managerId?: string;
};

const getAllBookings = async (query: BookingQuery) => {
  const database = getDB();
  const collection = database.collection<Booking>("bookings");

  const filter: Record<string, unknown> = {};

  if (query.managerId) {
    filter.managerId = query.managerId;
  }

  if (query.search) {
    const searchText = query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      { customer: { $regex: searchText, $options: "i" } },
      { event: { $regex: searchText, $options: "i" } },
      { package: { $regex: searchText, $options: "i" } },
      { location: { $regex: searchText, $options: "i" } },
    ];
  }

  if (query.status) {
    filter.status = query.status;
  }

  if (query.fromDate || query.toDate) {
    const dateFilter: Record<string, string> = {};

    if (query.fromDate) dateFilter.$gte = query.fromDate;
    if (query.toDate) dateFilter.$lte = query.toDate;

    filter.date = dateFilter;
  }

  const skip = (query.page - 1) * query.limit;
  const sortOrder = query.sort === "oldest" ? 1 : -1;

  const [bookings, totalBookings] = await Promise.all([
    collection
      .find(filter)
      .sort({ createdAt: sortOrder })
      .skip(skip)
      .limit(query.limit)
      .toArray(),
    collection.countDocuments(filter),
  ]);

  return {
    bookings,
    pagination: {
      currentPage: query.page,
      limit: query.limit,
      totalBookings,
      totalPages: Math.ceil(totalBookings / query.limit),
    },
  };
};

const createBooking = async (bookingData: CreateBookingData) => {
  const database = getDB();

  const packageData = await database.collection("packages").findOne({
    name: bookingData.package,
    status: "Active",
  });

  if (!packageData) {
    throw new Error("Selected catering package not found");
  }

  if (bookingData.guests < Number(packageData.minGuests)) {
    throw new Error(
      `Minimum ${packageData.minGuests} guests required for this package`
    );
  }

  const amount = Number(packageData.price) * bookingData.guests;

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Invalid package price");
  }

  const booking: Booking = {
    id: `CP-${Date.now()}`,
    customer: bookingData.customer,
    event: bookingData.event,
    package: bookingData.package,
    managerId:
      typeof packageData.managerId === "string"
        ? packageData.managerId
        : undefined,
    date: bookingData.date,
    location: bookingData.location,
    guests: bookingData.guests,
    specialRequirements: bookingData.specialRequirements || "",
    amount,
    status: "Pending",
    paymentStatus: "Unpaid",
    createdAt: new Date(),
  };

  await database.collection<Booking>("bookings").insertOne(booking);

  return booking;
};

const getBookingById = async (
  id: string,
  managerId?: string
) => {
  const database = getDB();

  const filter: Record<string, unknown> = { id };

  if (managerId) {
    filter.managerId = managerId;
  }

  return database.collection<Booking>("bookings").findOne(filter);
};

const updateBookingStatus = async (
  id: string,
  previousStatus: Booking["status"],
  status: Booking["status"],
  managerId?: string
) => {
  const database = getDB();
  const collection = database.collection<Booking>("bookings");

  const filter: Record<string, unknown> = {
    id,
    status: previousStatus,
  };

  if (managerId) {
    filter.managerId = managerId;
  }

  if (status === "Cancelled") {
    filter.eventStatus = { $ne: "Completed" };
    filter.paymentStatus = { $ne: "Paid" };
  }

  const result = await collection.updateOne(filter, {
    $set: { status },
  });

  if (result.matchedCount === 0) {
    return null;
  }

  return collection.findOne({
    id,
    ...(managerId ? { managerId } : {}),
  });
};

const updateEventStatus = async (
  id: string,
  previousEventStatus: Booking["eventStatus"],
  eventStatus: NonNullable<Booking["eventStatus"]>,
  managerId?: string
) => {
  const database = getDB();
  const collection = database.collection<Booking>("bookings");

  const filter: Record<string, unknown> = {
    id,
    status: "Confirmed",
  };

  if (managerId) {
    filter.managerId = managerId;
  }

  if (previousEventStatus) {
    filter.eventStatus = previousEventStatus;
  } else {
    filter.$or = [
      { eventStatus: { $exists: false } },
      { eventStatus: null },
    ];
  }

  const result = await collection.updateOne(filter, {
    $set: { eventStatus },
  });

  if (result.matchedCount === 0) {
    return null;
  }

  return collection.findOne({
    id,
    ...(managerId ? { managerId } : {}),
  });
};

export {
  getAllBookings,
  createBooking,
  getBookingById,
  updateBookingStatus,
  updateEventStatus,
};
