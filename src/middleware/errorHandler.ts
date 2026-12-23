
import { Request, Response, NextFunction } from "express";

const notFound = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
};

const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error("API Error:", error.message);

  res.status(500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
};

export { notFound, errorHandler };
