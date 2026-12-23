
import { Request, Response, NextFunction } from "express";
import { getRecentActivities } from "../services/adminActivity.service";

const getAdminRecentActivities = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const activities = await getRecentActivities();

    res.status(200).json({
      success: true,
      message: "Recent activities retrieved successfully",
      data: activities,
    });
  } catch (error) {
    next(error);
  }
};

export { getAdminRecentActivities };
