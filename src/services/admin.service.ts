
import { getDB } from "../config/database";

const getAdminDashboardStats = async () => {
  const database = getDB();

  const users = database.collection("user");
  const bookings = database.collection("bookings");
  const packages = database.collection("packages");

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
  };
};

export { getAdminDashboardStats };
