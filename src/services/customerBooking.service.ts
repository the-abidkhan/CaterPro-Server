
import { getDB } from "../config/database";
import { Booking } from "../types/booking";

const getMyBookings = async (customerEmail: string) => {
  const database = getDB();

  return await database
    .collection<Booking>("bookings")
    .find({ customer: customerEmail })
    .sort({ createdAt: -1 })
    .toArray();
};

const getMyBookingById = async (
  id: string,
  customerEmail: string
) => {
  const database = getDB();

  return await database
    .collection<Booking>("bookings")
    .findOne({
      id,
      customer: customerEmail,
    });
};

const cancelMyBooking = async (
  id: string,
  customerEmail: string
) => {
  const database = getDB();
  const collection = database.collection<Booking>("bookings");

  const result = await collection.updateOne(
    {
      id,
      customer: customerEmail,
      status: "Pending",
    },
    {
      $set: {
        status: "Cancelled",
      },
    }
  );

  if (result.matchedCount === 0) {
    return null;
  }

  return await collection.findOne({
    id,
    customer: customerEmail,
  });
};

export {
  getMyBookings,
  getMyBookingById,
  cancelMyBooking,
};
