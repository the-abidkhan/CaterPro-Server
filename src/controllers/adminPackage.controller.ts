
import { Request, Response, NextFunction } from "express";
import { getAllPackagesForAdmin } from "../services/adminPackage.service";

const getAdminPackages = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const packages = await getAllPackagesForAdmin();

    res.status(200).json({
      success: true,
      message: "All packages retrieved successfully",
      data: packages,
    });
  } catch (error) {
    next(error);
  }
};

export { getAdminPackages };
