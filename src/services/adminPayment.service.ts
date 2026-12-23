
import { getDB } from "../config/database";
import { Payment } from "../types/payment";

type PaymentQuery = {
  search?: string;
  status?: string;
  page: number;
  limit: number;
};

const getAllPayments = async (query: PaymentQuery) => {
  const database = getDB();
  const collection = database.collection<Payment>("payments");

  const filter: Record<string, unknown> = {};

  if (query.search) {
    const searchText = query.search.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    filter.$or = [
      { id: { $regex: searchText, $options: "i" } },
      { bookingId: { $regex: searchText, $options: "i" } },
      { customer: { $regex: searchText, $options: "i" } },
      { event: { $regex: searchText, $options: "i" } },
    ];
  }

  if (query.status) {
    filter.status = query.status;
  }

  const skip = (query.page - 1) * query.limit;

  const [payments, totalPayments, paidPayments, pendingPayments] =
    await Promise.all([
      collection
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(query.limit)
        .toArray(),

      collection.countDocuments(filter),

      collection.aggregate([
        { $match: { ...filter, status: "Paid" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]).toArray(),

      collection.countDocuments({
        ...filter,
        status: "Pending",
      }),
    ]);

  return {
    payments,
    summary: {
      totalPayments,
      totalPaidAmount: paidPayments[0]?.total || 0,
      pendingPayments,
    },
    pagination: {
      currentPage: query.page,
      limit: query.limit,
      totalPayments,
      totalPages: Math.ceil(totalPayments / query.limit),
    },
  };
};

export { getAllPayments };
