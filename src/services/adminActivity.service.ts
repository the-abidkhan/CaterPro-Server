
import { getDB } from "../config/database";

const getRecentActivities = async () => {
  const database = getDB();

  const recentBookings = await database
    .collection("bookings")
    .find({})
    .sort({ createdAt: -1 })
    .limit(10)
    .project({
      _id: 0,
      id: 1,
      customer: 1,
      event: 1,
      package: 1,
      amount: 1,
      status: 1,
      createdAt: 1,
    })
    .toArray();

  return recentBookings;
};

export { getRecentActivities };
