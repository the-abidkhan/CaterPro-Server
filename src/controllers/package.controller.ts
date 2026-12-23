
import { Request, Response, NextFunction } from "express";
import {
  getAllPackages,
  getPackageById,
  createPackage,
  updatePackage,
  updatePackageStatus,
} from "../services/package.service";
import { CateringPackage } from "../types/package";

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
    const id = req.params.id;

    if (typeof id !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid package ID",
      });
      return;
    }

    const packageData = await getPackageById(id);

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

const createNewPackage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const body = req.body || {};

    const id = typeof body.id === "string" ? body.id.trim() : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const category =
      typeof body.category === "string" ? body.category.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";

    const price = body.price;
    const minGuests = body.minGuests;

    if (
      !id ||
      !name ||
      !category ||
      !description ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(minGuests) ||
      minGuests <= 0
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide valid package information",
      });
      return;
    }

    if (
      id.length > 50 ||
      name.length > 100 ||
      category.length > 50 ||
      description.length > 1000
    ) {
      res.status(400).json({
        success: false,
        message: "Package information exceeds the allowed length",
      });
      return;
    }

    const packageData = await createPackage({
      id,
      name,
      category,
      price,
      minGuests,
      description,
    });

    res.status(201).json({
      success: true,
      message: "Package created successfully",
      data: packageData,
    });
  } catch (error) {
    next(error);
  }
};

const editPackage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id;
    const body = req.body || {};

    if (typeof id !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid package ID",
      });
      return;
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const category =
      typeof body.category === "string" ? body.category.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";

    const price = body.price;
    const minGuests = body.minGuests;

    if (
      !name ||
      !category ||
      !description ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(minGuests) ||
      minGuests <= 0
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide valid package information",
      });
      return;
    }

    if (
      name.length > 100 ||
      category.length > 50 ||
      description.length > 1000
    ) {
      res.status(400).json({
        success: false,
        message: "Package information exceeds the allowed length",
      });
      return;
    }

    const packageData = await updatePackage(id, {
      name,
      category,
      description,
      price,
      minGuests,
    });

    if (!packageData) {
      res.status(404).json({
        success: false,
        message: "Package not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Package updated successfully",
      data: packageData,
    });
  } catch (error) {
    next(error);
  }
};

const changePackageStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id;
    const { status } = req.body || {};

    const allowedStatuses: CateringPackage["status"][] = [
      "Active",
      "Inactive",
    ];

    if (typeof id !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid package ID",
      });
      return;
    }

    if (!allowedStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        message: "Status must be Active or Inactive",
      });
      return;
    }

    const packageData = await updatePackageStatus(id, status);

    if (!packageData) {
      res.status(404).json({
        success: false,
        message: "Package not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Package status updated successfully",
      data: packageData,
    });
  } catch (error) {
    next(error);
  }
};

export {
  getPackages,
  getSinglePackage,
  createNewPackage,
  editPackage,
  changePackageStatus,
};
