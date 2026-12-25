import { getDB } from "../config/database";

const getManagerDashboardStats = async (managerId: string) => {
  const database = getDB();

  const bookings = database.collection("bookings");
  const packages = database.collection("packages");
  const payments = database.collection("payments");

  const monthStart = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1
  );

  const [
    totalPackages,
    activePackages,
    totalBookings,
    pendingBookings,
    confirmedBookings,
    completedEvents,
    completedAwaitingPayment,
    bookingStatusDistribution,
    popularPackages,
    revenueData,
  ] = await Promise.all([
    packages.countDocuments({ managerId }),

    packages.countDocuments({
      managerId,
      status: "Active",
    }),

    bookings.countDocuments({ managerId }),

    bookings.countDocuments({
      managerId,
      status: "Pending",
    }),

    bookings.countDocuments({
      managerId,
      status: "Confirmed",
    }),

    bookings.countDocuments({
      managerId,
      status: "Confirmed",
      eventStatus: "Completed",
    }),

    bookings.countDocuments({
      managerId,
      status: "Confirmed",
      eventStatus: "Completed",
      paymentStatus: { $ne: "Paid" },
    }),

    bookings.aggregate([
      {
        $match: { managerId },
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          status: "$_id",
          count: 1,
        },
      },
    ]).toArray(),

    bookings.aggregate([
      {
        $match: { managerId },
      },
      {
        $group: {
          _id: "$package",
          totalBookings: { $sum: 1 },
          totalRevenue: { $sum: "$amount" },
        },
      },
      {
        $sort: { totalBookings: -1 },
      },
      {
        $limit: 5,
      },
      {
        $project: {
          _id: 0,
          package: "$_id",
          totalBookings: 1,
          totalRevenue: 1,
        },
      },
    ]).toArray(),

    payments.aggregate([
      {
        $match: {
          status: "Paid",
        },
      },
      {
        $lookup: {
          from: "bookings",
          localField: "bookingId",
          foreignField: "id",
          as: "booking",
        },
      },
      {
        $unwind: "$booking",
      },
      {
        $match: {
          "booking.managerId": managerId,
        },
      },
      {
        $group: {
          _id: null,
          totalPaid: { $sum: "$amount" },
          monthlyRevenue: {
            $sum: {
              $cond: [
                { $gte: ["$createdAt", monthStart] },
                "$amount",
                0,
              ],
            },
          },
        },
      },
    ]).toArray(),
  ]);

  return {
    packages: {
      total: totalPackages,
      active: activePackages,
      inactive: totalPackages - activePackages,
    },

    bookings: {
      total: totalBookings,
      pending: pendingBookings,
      confirmed: confirmedBookings,
      completed: completedEvents,
      completedAwaitingPayment,
      statusDistribution: bookingStatusDistribution,
    },

    revenue: {
      totalPaid: revenueData[0]?.totalPaid || 0,
      currentMonth: revenueData[0]?.monthlyRevenue || 0,
    },

    popularPackages,
  };
};

export { getManagerDashboardStats };