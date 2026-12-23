import Stripe from "stripe";

let stripe: Stripe | null = null;

const getStripe = () => {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is missing in .env");
  }

  if (!stripe) {
    stripe = new Stripe(secretKey);
  }

  return stripe;
};

export { getStripe };