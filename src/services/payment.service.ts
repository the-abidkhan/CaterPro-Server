
import { getDB } from "../config/database";
import { Payment } from "../types/payment";

const getCustomerPayments = async (customerEmail: string) => {
  const database = getDB();

  return await database
    .collection<Payment>("payments")
    .find({ customer: customerEmail })
    .sort({ createdAt: -1 })
    .toArray();
};

const getCustomerPaymentById = async (
  id: string,
  customerEmail: string
) => {
  const database = getDB();

  return await database
    .collection<Payment>("payments")
    .findOne({
      id,
      customer: customerEmail,
    });
};

export {
  getCustomerPayments,
  getCustomerPaymentById,
};
