
import express from "express";
import cors from "cors";
import packageRoutes from "./routes/package.routes";
import bookingRoutes from "./routes/booking.routes";
import { notFound, errorHandler } from "./middleware/errorHandler";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());

app.get("/", (req, res) => {
  res.send("CaterPro Server is Running!");
});

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CaterPro API is healthy",
  });
});

// Package API
app.use("/api/packages", packageRoutes);

// Booking API
app.use("/api/bookings", bookingRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

export default app;
