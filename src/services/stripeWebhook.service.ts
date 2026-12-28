
import { getDB } from "../config/database";
import type { Payment } from "../types/payment";
import type Stripe from "stripe";

const saveSuccessfulPayment = async (
  session: Stripe.Checkout.Session
) => {
  if (session.payment_status !== "paid") {
    return;
  }

  const bookingId = session.metadata?.bookingId;
  const customerEmail = session.metadata?.customerEmail;
  const checkoutRequestId = session.metadata?.checkoutRequestId;

  if (!bookingId || !customerEmail || !checkoutRequestId) {
    throw new Error("Payment metadata is missing");
  }

  if (
    session.currency !== "bdt" ||
    typeof session.amount_total !== "number" ||
    session.amount_total <= 0
  ) {
    throw new Error("Invalid payment currency or amount");
  }

  const database = getDB();
  const bookings = database.collection("bookings");
  const payments = database.collection<Payment>("payments");

  const booking = await bookings.findOne({
    id: bookingId,
    customer: customerEmail,
    status: "Confirmed",
    eventStatus: "Completed",
    checkoutRequestId,
    checkoutSessionId: session.id,
  });

  if (!booking) {
    // Allow retries of a webhook that has already marked this
    // exact session as paid.
    const alreadyPaidBooking = await bookings.findOne({
      id: bookingId,
      customer: customerEmail,
      paymentStatus: "Paid",
      paymentSessionId: session.id,
    });

    if (!alreadyPaidBooking) {
      throw new Error("Valid payment booking or session not found");
    }
  } else {
    const expectedAmount = Math.round(Number(booking.amount) * 100);

    if (
      !Number.isFinite(expectedAmount) ||
      expectedAmount <= 0 ||
      session.amount_total !== expectedAmount
    ) {
      throw new Error("Payment amount does not match booking amount");
    }

    // Atomic booking-level protection against another paid session.
    const updateResult = await bookings.updateOne(
      {
        id: bookingId,
        customer: customerEmail,
        status: "Confirmed",
        eventStatus: "Completed",
        paymentStatus: "Processing",
        checkoutRequestId,
        checkoutSessionId: session.id,
        paymentSessionId: { $exists: false },
      },
      {
        $set: {
          paymentStatus: "Paid",
          paymentSessionId: session.id,
        },
      }
    );

    if (updateResult.matchedCount === 0) {
      const retryBooking = await bookings.findOne({
        id: bookingId,
        customer: customerEmail,
        paymentStatus: "Paid",
        paymentSessionId: session.id,
      });

      if (!retryBooking) {
        throw new Error(
          "This booking has already been paid or its payment session is invalid"
        );
      }
    }
  }

  const payment: Payment = {
    id: session.id,
    bookingId,
    customer: customerEmail,
    event: String(booking?.event || "Catering Event"),
    date: String(booking?.date || ""),
    amount: session.amount_total / 100,
    method: "Stripe",
    status: "Paid",
    createdAt: new Date(),
  };

  // Repeated delivery of the same webhook cannot create another
  // record with the same Stripe session ID.
  await payments.updateOne(
    { id: session.id },
    { $setOnInsert: payment },
    { upsert: true }
  );
};

export { saveSuccessfulPayment };
