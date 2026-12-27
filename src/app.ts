
import express, { RequestHandler } from "express";
import cors from "cors";

import { connectDB } from "./config/database";

import packageRoutes from "./routes/package.routes";
import bookingRoutes from "./routes/booking.routes";
import categoryRoutes, {
  publicCategoryRoutes,
} from "./routes/category.routes";
import managerRoutes from "./routes/manager.routes";

import { requireAuth } from "./middleware/auth";
import { notFound, errorHandler } from "./middleware/errorHandler";

import customerBookingRoutes from "./routes/customerBooking.routes";

import adminRoutes from "./routes/admin.routes";
import adminUserRoutes from "./routes/adminUser.routes";
import adminPackageRoutes from "./routes/adminPackage.routes";
import adminBookingRoutes from "./routes/adminBooking.routes";
import adminPaymentRoutes from "./routes/adminPayment.routes";
import adminSettingsRoutes from "./routes/adminSettings.routes";

import paymentRoutes from "./routes/payment.routes";
import stripePaymentRoutes from "./routes/stripePayment.routes";
import stripeWebhookRoutes from "./routes/stripeWebhook.routes";
import aiRoutes from "./routes/ai.routes";

const app = express();

let authHandler: RequestHandler | null = null;

const handleBetterAuth: RequestHandler = async (req, res, next) => {
  try {
    if (!authHandler) {
      const [{ toNodeHandler }, { getAuth }] = await Promise.all([
        import("better-auth/node"),
        import("./config/auth.mjs"),
      ]);

      authHandler = toNodeHandler(getAuth());
    }

    return authHandler(req, res, next);
  } catch (error) {
    next(error);
  }
};

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

// Basic health routes do not require MongoDB.
app.get("/", (req, res) => {
  res.send("CaterPro Server is Running!");
});

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CaterPro API is healthy",
  });
});

// Connect to MongoDB before handling API requests.
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// BetterAuth routes.
app.all("/api/auth/{*any}", handleBetterAuth);

// Stripe webhook must receive the original raw request body.
app.use("/api/payment/webhook", stripeWebhookRoutes);

// Parse JSON for all remaining API routes.
app.use(express.json());

app.get("/api/me", requireAuth, (req, res) => {
  res.status(200).json({
    success: true,
    message: "User session retrieved successfully",
    data: res.locals.user,
  });
});

app.use("/api/packages", packageRoutes);
app.use("/api/categories", publicCategoryRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/customer/bookings", customerBookingRoutes);

app.use("/api/manager", managerRoutes);
app.use("/api/ai", aiRoutes);

app.use("/api/admin", adminRoutes);
app.use("/api/admin/users", adminUserRoutes);
app.use("/api/admin/packages", adminPackageRoutes);
app.use("/api/admin/categories", categoryRoutes);
app.use("/api/admin/bookings", adminBookingRoutes);
app.use("/api/admin/payments", adminPaymentRoutes);
app.use("/api/admin/settings", adminSettingsRoutes);

app.use("/api/payments", paymentRoutes);
app.use("/api/payment", stripePaymentRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
