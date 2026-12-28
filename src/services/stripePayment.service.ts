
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

  // Reuse an existing active Checkout Session.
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

    await bookings.updateOne(
      {
        id: bookingId,
        customer: customerEmail,
        checkoutSessionId: existingSession.id,
        paymentStatus: "Processing",
      },
      {
        $set: { paymentStatus: "Unpaid" },
        $unset: {
          checkoutSessionId: "",
          checkoutRequestId: "",
        },
      }
    );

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

  const checkoutRequestId = randomUUID();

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

  const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";

  try {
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
              unit_amount: Math.round(amount * 100),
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
      },
      {
        $set: {
          checkoutSessionId: session.id,
        },
      }
    );

    if (saveSessionResult.matchedCount === 0) {
      throw new Error("Unable to save the payment session");
    }

    return session;
  } catch (error) {
    // Release the booking claim if session creation fails.
    await bookings.updateOne(
      {
        id: bookingId,
        customer: customerEmail,
        checkoutRequestId,
        paymentStatus: "Processing",
      },
      {
        $set: { paymentStatus: "Unpaid" },
        $unset: {
          checkoutRequestId: "",
          checkoutSessionId: "",
        },
      }
    );

    throw error;
  }
};

export { createCheckoutSession };
