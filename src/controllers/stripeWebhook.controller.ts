import { Request, Response } from "express";
import Stripe from "stripe";
import { getStripe } from "../config/stripe";
import { saveSuccessfulPayment } from "../services/stripeWebhook.service";

const handleStripeWebhook = async (req: Request, res: Response) => {
  const signature = req.headers["stripe-signature"];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    res.status(400).json({
      success: false,
      message: "Stripe webhook configuration is missing",
    });
    return;
  }

  let event: Stripe.Event;

  try {
    event = getStripe().webhooks.constructEvent(
      req.body,
      signature,
      webhookSecret
    );
  } catch {
    res.status(400).json({
      success: false,
      message: "Invalid Stripe webhook signature",
    });
    return;
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;

      await saveSuccessfulPayment(session);
    }

    res.status(200).json({
      success: true,
      received: true,
    });
  } catch (error) {
    console.error("Stripe webhook processing failed:", error);

    res.status(500).json({
      success: false,
      message: "Webhook processing failed",
    });
  }
};

export { handleStripeWebhook };