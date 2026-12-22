
import express from "express";
import cors from "cors";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL,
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

export default app;
