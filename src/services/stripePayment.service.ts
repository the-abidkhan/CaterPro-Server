import { getDB } from "../config/database";
import { getStripe } from "../config/stripe";

const createCheckoutSession = async (
  bookingId: string,
  customerEmail: string
) => {
  const database = getDB();

  const booking = await database.collection("bookings").findOne({
    id: bookingId,
    customer: customerEmail,
    status: "Confirmed",
    eventStatus: "Completed",
  });

  if (!booking) {
    throw new Error("Completed booking not found");
  }

  const existingPayment = await database.collection("payments").findOne({
    bookingId,
    status: "Paid",
  });

  if (existingPayment) {
    throw new Error("This booking has already been paid");
  }

  const amount = Number(booking.amount);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Invalid booking amount");
  }

  const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";

  const session = await getStripe().checkout.sessions.create({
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
    },
    success_url: `${clientUrl}/dashboard/customer/payments?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${clientUrl}/dashboard/customer/bookings`,
  });

  return session;
};

export { createCheckoutSession };