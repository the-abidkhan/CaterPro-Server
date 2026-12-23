
import { getDB } from "../config/database";

const getAdminDashboardStats = async () => {
  const database = getDB();

  const users = database.collection("user");
  const bookings = database.collection("bookings");
  const packages = database.collection("packages");
  const payments = database.collection("payments");

  const [
    totalUsers,
    totalCustomers,
    totalManagers,
    totalAdmins,
    totalBookings,
    pendingBookings,
    confirmedBookings,
    completedEvents,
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

    packages.countDocuments({ status: "Active" }),
    packages.countDocuments({ status: "Inactive" }),

    payments.aggregate([
      { $match: { status: "Paid" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]).toArray(),

    payments.aggregate([
      { $match: { status: "Pending" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]).toArray(),

    payments.aggregate([
      {
        $match: {
          status: "Paid",
          createdAt: {
            $gte: new Date(
              new Date().getFullYear(),
              new Date().getMonth(),
              1
            ),
          },
        },
      },
      { $group: { _id: null, total: { $sum: "$amount" } } },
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
    },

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
