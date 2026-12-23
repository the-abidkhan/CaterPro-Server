
import { getDB } from "../config/database";
import { Booking } from "../types/booking";

type CreateBookingData = {
  customer: string;
  event: string;
  package: string;
  date: string;
  guests: number;
};

const getAllBookings = async () => {
  const database = getDB();

  return await database
    .collection<Booking>("bookings")
    .find()
    .sort({ createdAt: -1 })
    .toArray();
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

  const booking: Booking = {
    id: `CP-${Date.now()}`,
    customer: bookingData.customer,
    event: bookingData.event,
    package: bookingData.package,
    date: bookingData.date,
    guests: bookingData.guests,
    amount,
    status: "Pending",
    createdAt: new Date(),
  };

  await database.collection<Booking>("bookings").insertOne(booking);

  return booking;
};

const getBookingById = async (id: string) => {
  const database = getDB();

  return await database
    .collection<Booking>("bookings")
    .findOne({ id });
};

const updateBookingStatus = async (
  id: string,
  status: Booking["status"]
) => {
  const database = getDB();
  const collection = database.collection<Booking>("bookings");

  const result = await collection.updateOne(
    { id },
    { $set: { status } }
  );

  if (result.matchedCount === 0) {
    return null;
  }

  return await collection.findOne({ id });
};

const updateEventStatus = async (
  id: string,
  eventStatus: NonNullable<Booking["eventStatus"]>
) => {
  const database = getDB();
  const collection = database.collection<Booking>("bookings");

  const result = await collection.updateOne(
    { id, status: "Confirmed" },
    { $set: { eventStatus } }
  );

  if (result.matchedCount === 0) {
    return null;
  }

  return await collection.findOne({ id });
};

export {
  getAllBookings,
  createBooking,
  getBookingById,
  updateBookingStatus,
  updateEventStatus,
};
