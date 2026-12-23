
import { getDB } from "../config/database";
import { Booking } from "../types/booking";

type CreateBookingData = {
  customer: string;
  event: string;
  package: string;
  date: string;
  guests: number;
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

  return await database.collection<Booking>("bookings").findOne({ id });
};

export { createBooking, getBookingById };
