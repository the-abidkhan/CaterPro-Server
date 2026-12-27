
import { Request, Response, NextFunction } from "express";
import {
  getAllPackages,
  getPackageById,
  getManagerPackages,
  createPackage,
  updatePackage,
  updatePackageStatus,
  deletePackage,
} from "../services/package.service";
import { CateringPackage, MenuItem } from "../types/package";

const getPackages = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim()
        : "";

    const category =
      typeof req.query.category === "string"
        ? req.query.category.trim()
        : "";

    const minPrice =
      req.query.minPrice !== undefined
        ? Number(req.query.minPrice)
        : undefined;

    const maxPrice =
      req.query.maxPrice !== undefined
        ? Number(req.query.maxPrice)
        : undefined;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 9;

    const allowedSorts = [
      "newest",
      "oldest",
      "price-low",
      "price-high",
      "name",
    ];

    const sort =
      typeof req.query.sort === "string" &&
      allowedSorts.includes(req.query.sort)
        ? req.query.sort
        : "newest";

    if (
      page < 1 ||
      limit < 1 ||
      limit > 50 ||
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      (minPrice !== undefined &&
        (!Number.isFinite(minPrice) || minPrice < 0)) ||
      (maxPrice !== undefined &&
        (!Number.isFinite(maxPrice) || maxPrice < 0)) ||
      (minPrice !== undefined &&
        maxPrice !== undefined &&
        minPrice > maxPrice)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid package search or pagination parameters",
      });
      return;
    }

    const result = await getAllPackages({
      search,
      category,
      minPrice,
      maxPrice,
      sort,
      page,
      limit,
    });

    res.status(200).json({
      success: true,
      message: "Packages retrieved successfully",
      data: result.packages,
      categories: result.categories,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const getManagerPackageList = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = res.locals.user;
    const packages = await getManagerPackages(user.id);

    res.status(200).json({
      success: true,
      message: "Manager packages retrieved successfully",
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

const getOptionalText = (value: unknown): string | undefined => {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmedValue = value.trim();
  return trimmedValue || undefined;
};

const validateMenuItems = (
  value: unknown
): MenuItem[] | null => {
  if (!Array.isArray(value)) {
    return null;
  }

  const menuItems: MenuItem[] = [];

  for (let index = 0; index < value.length; index++) {
    const item = value[index];

    if (
      !item ||
      typeof item.name !== "string" ||
      !item.name.trim() ||
      typeof item.description !== "string" ||
      !item.description.trim() ||
      typeof item.category !== "string" ||
      !item.category.trim()
    ) {
      return null;
    }

    if (
      item.name.trim().length > 100 ||
      item.description.trim().length > 500 ||
      item.category.trim().length > 50
    ) {
      return null;
    }

    menuItems.push({
      id:
        typeof item.id === "string" && item.id.trim()
          ? item.id.trim()
          : `${Date.now()}-${index}`,
      name: item.name.trim(),
      description: item.description.trim(),
      category: item.category.trim(),
      image: getOptionalText(item.image),
    });
  }

  return menuItems;
};

const createNewPackage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const body = req.body || {};
    const user = res.locals.user;

    const id = typeof body.id === "string" ? body.id.trim() : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const category =
      typeof body.category === "string" ? body.category.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";

    const price = body.price;
    const minGuests = body.minGuests;

    const menuItems = validateMenuItems(body.menuItems);
    const image = getOptionalText(body.image);
    const additionalInfo = getOptionalText(body.additionalInfo);

    if (
      !id ||
      !name ||
      !category ||
      !description ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(minGuests) ||
      minGuests <= 0 ||
      !menuItems ||
      (image === undefined && body.image !== undefined && body.image !== "") ||
      (additionalInfo === undefined &&
        body.additionalInfo !== undefined &&
        body.additionalInfo !== "")
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide valid package information and menu items",
      });
      return;
    }

    if (
      id.length > 50 ||
      name.length > 100 ||
      category.length > 50 ||
      description.length > 1000 ||
      (image && image.length > 500) ||
      (additionalInfo && additionalInfo.length > 1000)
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
      image,
      additionalInfo,
      menuItems,
      managerId: user.role === "manager" ? user.id : undefined,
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
    const user = res.locals.user;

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

    const packageUpdate: {
      name: string;
      category: string;
      description: string;
      price: number;
      minGuests: number;
      image?: string;
      additionalInfo?: string;
      menuItems?: MenuItem[];
    } = {
      name,
      category,
      description,
      price,
      minGuests,
    };

    if (body.image !== undefined) {
      const image = getOptionalText(body.image);

      if (image === undefined && body.image !== "") {
        res.status(400).json({
          success: false,
          message: "Invalid package image",
        });
        return;
      }

      if (image && image.length > 500) {
        res.status(400).json({
          success: false,
          message: "Package image URL is too long",
        });
        return;
      }

      packageUpdate.image = image;
    }

    if (body.additionalInfo !== undefined) {
      const additionalInfo = getOptionalText(body.additionalInfo);

      if (additionalInfo === undefined && body.additionalInfo !== "") {
        res.status(400).json({
          success: false,
          message: "Invalid additional information",
        });
        return;
      }

      if (additionalInfo && additionalInfo.length > 1000) {
        res.status(400).json({
          success: false,
          message: "Additional information is too long",
        });
        return;
      }

      packageUpdate.additionalInfo = additionalInfo;
    }

    if (body.menuItems !== undefined) {
      const menuItems = validateMenuItems(body.menuItems);

      if (!menuItems) {
        res.status(400).json({
          success: false,
          message: "Please provide valid menu items",
        });
        return;
      }

      packageUpdate.menuItems = menuItems;
    }

    const managerId =
      user.role === "manager" ? user.id : undefined;

    const packageData = await updatePackage(
      id,
      packageUpdate,
      managerId
    );

    if (!packageData) {
      res.status(404).json({
        success: false,
        message: "Package not found or you do not own this package",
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
    const user = res.locals.user;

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

    const managerId =
      user.role === "manager" ? user.id : undefined;

    const packageData = await updatePackageStatus(
      id,
      status,
      managerId
    );

    if (!packageData) {
      res.status(404).json({
        success: false,
        message: "Package not found or you do not own this package",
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

const removePackage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id;
    const user = res.locals.user;

    if (typeof id !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid package ID",
      });
      return;
    }

    const managerId =
      user.role === "manager" ? user.id : undefined;

    const deleted = await deletePackage(id, managerId);

    if (!deleted) {
      res.status(404).json({
        success: false,
        message: "Package not found or you do not own this package",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Package deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export {
  getPackages,
  getManagerPackageList,
  getSinglePackage,
  createNewPackage,
  editPackage,
  changePackageStatus,
  removePackage,
};
