import { randomUUID } from "crypto";
import { getDB } from "../config/database";
import { getStripe } from "../config/stripe";

const createCheckoutSession = async (
  bookingId: string,
  customerEmail: string
) => {
  const database = getDB();
  const bookings = database.collection("bookings");
  const stripe = getStripe();

  let booking = await bookings.findOne({
    id: bookingId,
    customer: customerEmail,
    status: "Confirmed",
    eventStatus: "Completed",
  });

  if (!booking) {
    throw new Error("Completed booking not found");
  }

  if (
    booking.paymentStatus === "Paid" ||
    booking.paymentSessionId
  ) {
    throw new Error("This booking has already been paid");
  }

  // Reuse an existing Stripe Checkout Session when possible.
  if (
    booking.paymentStatus === "Processing" &&
    typeof booking.checkoutSessionId === "string"
  ) {
    const existingSession = await stripe.checkout.sessions.retrieve(
      booking.checkoutSessionId
    );

    if (existingSession.status === "open" && existingSession.url) {
      return existingSession;
    }

    if (existingSession.status === "complete") {
      throw new Error(
        "Payment is being processed. Please refresh your payment history."
      );
    }

    // Only an expired session can release this checkout claim.
    const releaseResult = await bookings.updateOne(
      {
        id: bookingId,
        customer: customerEmail,
        checkoutRequestId: booking.checkoutRequestId,
        checkoutSessionId: existingSession.id,
        paymentStatus: "Processing",
      },
      {
        $set: {
          paymentStatus: "Unpaid",
        },
        $unset: {
          checkoutSessionId: "",
          checkoutRequestId: "",
        },
      }
    );

    if (releaseResult.matchedCount === 0) {
      throw new Error(
        "Payment status changed. Please refresh your bookings."
      );
    }

    booking = await bookings.findOne({
      id: bookingId,
      customer: customerEmail,
      status: "Confirmed",
      eventStatus: "Completed",
    });

    if (!booking) {
      throw new Error("Completed booking not found");
    }
  }

  const amount = Number(booking.amount);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Invalid booking amount");
  }

  const unitAmount = Math.round(amount * 100);

  if (!Number.isSafeInteger(unitAmount) || unitAmount <= 0) {
    throw new Error("Invalid payment amount");
  }

  let checkoutRequestId: string;

  if (booking.paymentStatus === "Processing") {
    // A previous request may have created a Stripe session
    // but failed before saving its session ID in MongoDB.
    // Reuse the same idempotency key to recover that session.
    if (
      typeof booking.checkoutRequestId !== "string" ||
      !booking.checkoutRequestId
    ) {
      throw new Error(
        "Payment is already processing. Please contact support if it remains stuck."
      );
    }

    checkoutRequestId = booking.checkoutRequestId;
  } else {
    checkoutRequestId = randomUUID();

    // Only one request can claim an unpaid booking.
    const claimResult = await bookings.updateOne(
      {
        id: bookingId,
        customer: customerEmail,
        status: "Confirmed",
        eventStatus: "Completed",
        paymentStatus: { $nin: ["Paid", "Processing"] },
      },
      {
        $set: {
          paymentStatus: "Processing",
          checkoutRequestId,
        },
      }
    );

    if (claimResult.matchedCount === 0) {
      throw new Error(
        "A payment session already exists or this booking has already been paid."
      );
    }
  }

  const clientUrl =
    process.env.CLIENT_URL || "http://localhost:3000";

  // Do not release the Processing status if Stripe returns an error.
  // The request may have reached Stripe even if the response was lost.
  // A retry with the same idempotency key can recover the same session.
  const session = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      customer_email: customerEmail,
      line_items: [
        {
          price_data: {
            currency: "bdt",
            product_data: {
              name: `${booking.event} - ${booking.package}`,
            },
            unit_amount: unitAmount,
          },
          quantity: 1,
        },
      ],
      metadata: {
        bookingId,
        customerEmail,
        checkoutRequestId,
      },
      success_url: `${clientUrl}/dashboard/customer/payments?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl}/dashboard/customer/bookings`,
    },
    {
      idempotencyKey: checkoutRequestId,
    }
  );

  const saveSessionResult = await bookings.updateOne(
    {
      id: bookingId,
      customer: customerEmail,
      checkoutRequestId,
      paymentStatus: "Processing",
      paymentSessionId: { $exists: false },
    },
    {
      $set: {
        checkoutSessionId: session.id,
      },
    }
  );

  if (saveSessionResult.matchedCount === 0) {
    // Keep the booking in Processing.
    // A later retry can retrieve the same session using
    // the stored checkoutRequestId.
    throw new Error(
      "Payment session could not be saved. Please retry shortly."
    );
  }

  return session;
};

export { createCheckoutSession };