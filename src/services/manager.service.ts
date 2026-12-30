
import { getDB } from "../config/database";
import { Booking } from "../types/booking";
import { CateringPackage } from "../types/package";
import { Payment } from "../types/payment";

const getManagerDashboardStats = async (managerId: string) => {
  const database = getDB();

  const bookings = database.collection<Booking>("bookings");
  const packages = database.collection<CateringPackage>("packages");
  const payments = database.collection<Payment>("payments");

  const monthStart = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1
  );

  // Get all package names owned by this manager.
  const managerPackages = await packages
    .find({ managerId })
    .project<{ name: string }>({
      name: 1,
      _id: 0,
    })
    .toArray();

  const managerPackageNames = [
    ...new Set(managerPackages.map((item) => item.name)),
  ];

  // Check whether another manager owns a package with the same name.
  const packagesWithSameNames =
    managerPackageNames.length > 0
      ? await packages
          .find({
            name: { $in: managerPackageNames },
          })
          .project<{ name: string; managerId?: string }>({
            name: 1,
            managerId: 1,
            _id: 0,
          })
          .toArray()
      : [];

  const packageOwners = new Map<string, Set<string | null>>();

  packagesWithSameNames.forEach((packageData) => {
    if (!packageOwners.has(packageData.name)) {
      packageOwners.set(packageData.name, new Set());
    }

    packageOwners
      .get(packageData.name)!
      .add(packageData.managerId || null);
  });

  // Only use legacy package names that belong exclusively to this manager.
  const legacyPackageNames = managerPackageNames.filter((name) => {
    const owners = packageOwners.get(name);

    return (
      owners?.size === 1 &&
      owners.has(managerId)
    );
  });

  // Include new bookings and safely identifiable old bookings.
  const managerBookingFilter = {
  $or: [
    { managerId },
    {
      managerId: { $exists: false },
      package: { $in: legacyPackageNames },
    },
  ],
};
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

    bookings.countDocuments(managerBookingFilter),

    bookings.countDocuments({
      ...managerBookingFilter,
      status: "Pending",
    }),

    bookings.countDocuments({
      ...managerBookingFilter,
      status: "Confirmed",
    }),

    bookings.countDocuments({
      ...managerBookingFilter,
      status: "Confirmed",
      eventStatus: "Completed",
    }),

    bookings.countDocuments({
      ...managerBookingFilter,
      status: "Confirmed",
      eventStatus: "Completed",
      paymentStatus: { $ne: "Paid" },
    }),

    bookings.aggregate([
      {
        $match: managerBookingFilter,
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
        $match: managerBookingFilter,
      },
      {
        $group: {
          _id: "$package",
          totalBookings: { $sum: 1 },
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
          $or: [
            {
              "booking.managerId": managerId,
            },
            {
              "booking.managerId": { $exists: false },
              "booking.package": { $in: legacyPackageNames },
            },
            {
              "booking.managerId": null,
              "booking.package": { $in: legacyPackageNames },
            },
          ],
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
