
import { Request, Response, NextFunction } from "express";
import {
  getAllPackages,
  getPackageById,
} from "../services/package.service";

const getPackages = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const packages = await getAllPackages();

    res.status(200).json({
      success: true,
      message: "Packages retrieved successfully",
      data: packages,
    });
  } catch (error) {
    next(error);
  }
};

const getSinglePackage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const packageId = req.params.id;

if (typeof packageId !== "string") {
  res.status(400).json({
    success: false,
    message: "Invalid package ID",
  });
  return;
}

const packageData = await getPackageById(packageId);

    if (!packageData) {
      res.status(404).json({
        success: false,
        message: "Package not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Package retrieved successfully",
      data: packageData,
    });
  } catch (error) {
    next(error);
  }
};

export { getPackages, getSinglePackage };
