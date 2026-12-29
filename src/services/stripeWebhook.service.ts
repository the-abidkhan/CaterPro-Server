import { getDB } from "../config/database";
import type { Payment } from "../types/payment";
import type Stripe from "stripe";

const saveSuccessfulPayment = async (
  session: Stripe.Checkout.Session
) => {
  if (session.payment_status !== "paid") {
    return;
  }

  if (session.mode !== "payment" || session.status !== "complete") {
    throw new Error("Invalid or incomplete Stripe Checkout Session");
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
    !Number.isSafeInteger(session.amount_total) ||
    session.amount_total <= 0
  ) {
    throw new Error("Invalid payment currency or amount");
  }

  const database = getDB();
  const bookings = database.collection("bookings");
  const payments = database.collection<Payment>("payments");

  let booking = await bookings.findOne({
    id: bookingId,
    customer: customerEmail,
    status: "Confirmed",
    eventStatus: "Completed",
    checkoutRequestId,
    checkoutSessionId: session.id,
  });

  if (!booking) {
    // A previous webhook attempt may already have marked
    // this exact session as paid.
    // Fetch the booking again so the payment record keeps
    // the original event and date information.
    booking = await bookings.findOne({
      id: bookingId,
      customer: customerEmail,
      paymentStatus: "Paid",
      paymentSessionId: session.id,
      checkoutRequestId,
    });

    if (!booking) {
      throw new Error("Valid payment booking or session not found");
    }
  }

  const expectedAmount = Math.round(Number(booking.amount) * 100);

  if (
    !Number.isSafeInteger(expectedAmount) ||
    expectedAmount <= 0 ||
    session.amount_total !== expectedAmount
  ) {
    throw new Error("Payment amount does not match booking amount");
  }

  if (booking.paymentStatus !== "Paid") {
    // Atomic protection against another Checkout Session
    // paying the same booking.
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
      // Handle a repeated webhook delivery safely.
      const retryBooking = await bookings.findOne({
        id: bookingId,
        customer: customerEmail,
        paymentStatus: "Paid",
        paymentSessionId: session.id,
        checkoutRequestId,
      });

      if (!retryBooking) {
        throw new Error(
          "This booking has already been paid or its payment session is invalid"
        );
      }

      booking = retryBooking;
    }
  }

  const payment: Payment = {
    id: session.id,
    bookingId,
    customer: customerEmail,
    event: String(booking.event || "Catering Event"),
    date: String(booking.date || ""),
    amount: session.amount_total / 100,
    method: "Stripe",
    status: "Paid",
    createdAt: new Date(),
  };

  // A repeated webhook cannot create a duplicate payment record.
  await payments.updateOne(
    { id: session.id },
    {
      $setOnInsert: payment,
    },
    {
      upsert: true,
    }
  );
};

export { saveSuccessfulPayment };