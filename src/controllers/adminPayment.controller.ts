
import { Request, Response, NextFunction } from "express";
import { getAllPayments } from "../services/adminPayment.service";

const getPayments = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const getQueryValue = (value: unknown): string =>
      typeof value === "string" ? value : "";

    const page = Number(getQueryValue(req.query.page)) || 1;
    const limit = Number(getQueryValue(req.query.limit)) || 10;
    const search = getQueryValue(req.query.search);
    const status = getQueryValue(req.query.status);

    const allowedStatuses = [
      "Paid",
      "Pending",
      "Failed",
      "Refunded",
    ];

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid page or limit. Limit must be between 1 and 100.",
      });
      return;
    }

    if (status && !allowedStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        message: "Invalid payment status",
      });
      return;
    }

    const result = await getAllPayments({
      search,
      status,
      page,
      limit,
    });

    res.status(200).json({
      success: true,
      message: "Payments retrieved successfully",
      data: result.payments,
      summary: result.summary,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export { getPayments };
