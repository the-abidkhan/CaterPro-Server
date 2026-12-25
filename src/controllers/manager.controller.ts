import { Request, Response, NextFunction } from "express";
import { getManagerDashboardStats } from "../services/manager.service";

const getDashboardStats = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = res.locals.user;

    if (!user?.id) {
      res.status(401).json({
        success: false,
        message: "Manager information not found",
      });
      return;
    }

    const stats = await getManagerDashboardStats(user.id);

    res.status(200).json({
      success: true,
      message: "Manager dashboard statistics retrieved successfully",
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export { getDashboardStats };