import { getDB } from "../config/database";
import type { Payment } from "../types/payment";

const saveSuccessfulPayment = async (
  session: {
    id: string;
    payment_status: string;
    currency: string | null;
    amount_total: number | null;
    metadata: StripeMetadata | null;
  }
) => {
  if (session.payment_status !== "paid") {
    return;
  }

  const bookingId = session.metadata?.bookingId;
  const customerEmail = session.metadata?.customerEmail;

  if (!bookingId || !customerEmail) {
    throw new Error("Payment metadata is missing");
  }

  if (session.currency !== "bdt" || !session.amount_total) {
    throw new Error("Invalid payment currency or amount");
  }

  const database = getDB();

  const booking = await database.collection("bookings").findOne({
    id: bookingId,
    customer: customerEmail,
    status: "Confirmed",
  });

  if (!booking) {
    throw new Error("Related confirmed booking not found");
  }

  const expectedAmount = Math.round(Number(booking.amount) * 100);

  if (session.amount_total !== expectedAmount) {
    throw new Error("Payment amount does not match booking amount");
  }

  const payment: Payment = {
    id: session.id,
    bookingId,
    customer: customerEmail,
    event: String(booking.event),
    date: String(booking.date),
    amount: session.amount_total / 100,
    method: "Stripe",
    status: "Paid",
    createdAt: new Date(),
  };

  await database.collection<Payment>("payments").updateOne(
    { id: session.id },
    { $setOnInsert: payment },
    { upsert: true }
  );
};

type StripeMetadata = {
  bookingId?: string;
  customerEmail?: string;
};

export { saveSuccessfulPayment };