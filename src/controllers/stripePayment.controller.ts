
import { Request, Response, NextFunction } from "express";
import { createCheckoutSession } from "../services/stripePayment.service";

const startCheckout = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const bookingId = req.body?.bookingId;
    const customerEmail = res.locals.user.email;

    if (
      typeof bookingId !== "string" ||
      !bookingId.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Valid booking ID is required",
      });
      return;
    }

    const session = await createCheckoutSession(
      bookingId.trim(),
      customerEmail
    );

    res.status(200).json({
      success: true,
      message: "Checkout session created successfully",
      data: {
        sessionId: session.id,
        checkoutUrl: session.url,
      },
    });
  } catch (error) {
    next(error);
  }
};

export { startCheckout };
