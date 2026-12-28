import { getDB } from "../config/database";

const getAdminDashboardStats = async () => {
  const database = getDB();

  const users = database.collection("user");
  const bookings = database.collection("bookings");
  const packages = database.collection("packages");
  const payments = database.collection("payments");

  const currentMonthStart = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1
  );

  const [
    totalUsers,
    totalCustomers,
    totalManagers,
    totalAdmins,
    totalBookings,
    pendingBookings,
    confirmedBookings,
    completedEvents,
    completedAwaitingPayment,
    statusDistribution,
    popularPackages,
    activePackages,
    inactivePackages,
    paidRevenue,
    pendingRevenue,
    monthlyRevenue,
  ] = await Promise.all([
    users.countDocuments(),
    users.countDocuments({ role: "customer" }),
    users.countDocuments({ role: "manager" }),
    users.countDocuments({ role: "admin" }),

    bookings.countDocuments(),
    bookings.countDocuments({ status: "Pending" }),
    bookings.countDocuments({ status: "Confirmed" }),
    bookings.countDocuments({ eventStatus: "Completed" }),

    bookings.countDocuments({
      status: "Confirmed",
      eventStatus: "Completed",
      paymentStatus: { $ne: "Paid" },
    }),

    bookings.aggregate([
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
      { $sort: { count: -1 } },
    ]).toArray(),

    bookings.aggregate([
      {
        $group: {
          _id: "$package",
          totalBookings: { $sum: 1 },
          totalBookingValue: { $sum: "$amount" },
        },
      },
      { $sort: { totalBookings: -1 } },
      { $limit: 5 },
      {
        $project: {
          _id: 0,
          package: "$_id",
          totalBookings: 1,
          totalBookingValue: 1,
        },
      },
    ]).toArray(),

    packages.countDocuments({ status: "Active" }),
    packages.countDocuments({ status: "Inactive" }),

    payments.aggregate([
      { $match: { status: "Paid" } },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]).toArray(),

    bookings.aggregate([
      {
        $match: {
          status: "Confirmed",
          eventStatus: "Completed",
          paymentStatus: { $ne: "Paid" },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]).toArray(),

    payments.aggregate([
      {
        $match: {
          status: "Paid",
          createdAt: { $gte: currentMonthStart },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]).toArray(),
  ]);

  return {
    users: {
      total: totalUsers,
      customers: totalCustomers,
      managers: totalManagers,
      admins: totalAdmins,
    },

    bookings: {
      total: totalBookings,
      pending: pendingBookings,
      confirmed: confirmedBookings,
      completed: completedEvents,
      completedAwaitingPayment,
      statusDistribution,
    },

    popularPackages,

    packages: {
      active: activePackages,
      inactive: inactivePackages,
      total: activePackages + inactivePackages,
    },

    revenue: {
      totalPaid: paidRevenue[0]?.total || 0,
      totalPending: pendingRevenue[0]?.total || 0,
      currentMonth: monthlyRevenue[0]?.total || 0,
    },
  };
};

export { getAdminDashboardStats };