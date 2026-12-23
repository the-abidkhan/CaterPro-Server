
import { Request, Response, NextFunction } from "express";
import {
  getCustomerPayments,
  getCustomerPaymentById,
} from "../services/payment.service";

const getMyPayments = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const customerEmail = res.locals.user.email;

    const payments = await getCustomerPayments(customerEmail);

    res.status(200).json({
      success: true,
      message: "Payment history retrieved successfully",
      data: payments,
    });
  } catch (error) {
    next(error);
  }
};

const getMyPaymentDetails = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id;
    const customerEmail = res.locals.user.email;

    if (typeof id !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid payment ID",
      });
      return;
    }

    const payment = await getCustomerPaymentById(
      id,
      customerEmail
    );

    if (!payment) {
      res.status(404).json({
        success: false,
        message: "Payment not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Payment details retrieved successfully",
      data: payment,
    });
  } catch (error) {
    next(error);
  }
};

export { getMyPayments, getMyPaymentDetails };
