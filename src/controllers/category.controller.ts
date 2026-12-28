import { Request, Response, NextFunction } from "express";
import {
  getAllCategories,
  getActiveCategories,
  createCategory,
  updateCategory,
  updateCategoryStatus,
  deleteCategory,
} from "../services/category.service";

const getCategories = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const categories = await getAllCategories();

    res.status(200).json({
      success: true,
      message: "Categories retrieved successfully",
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

const getPublicCategories = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const categories = await getActiveCategories();

    res.status(200).json({
      success: true,
      message: "Active categories retrieved successfully",
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

const addCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const name =
      typeof req.body?.name === "string"
        ? req.body.name.trim()
        : "";

    if (!name || name.length > 50) {
      res.status(400).json({
        success: false,
        message: "Category name must be 1-50 characters",
      });
      return;
    }

    const category = await createCategory(name);

    if (category === "DUPLICATE") {
      res.status(409).json({
        success: false,
        message: "Category already exists",
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

const editCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id;
    const name =
      typeof req.body?.name === "string"
        ? req.body.name.trim()
        : "";

    if (typeof id !== "string" || !name || name.length > 50) {
      res.status(400).json({
        success: false,
        message: "Valid category ID and name are required",
      });
      return;
    }

    const category = await updateCategory(id, name);

    if (category === "DUPLICATE") {
      res.status(409).json({
        success: false,
        message: "Category name already exists",
      });
      return;
    }

    if (!category) {
      res.status(404).json({
        success: false,
        message: "Category not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

const changeCategoryStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id;
    const status = req.body?.status;

    if (
      typeof id !== "string" ||
      !["Active", "Inactive"].includes(status)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid category status",
      });
      return;
    }

    const category = await updateCategoryStatus(id, status);

    if (!category) {
      res.status(404).json({
        success: false,
        message: "Category not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Category status updated successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

const removeCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
      return;
    }

    const result = await deleteCategory(id);

    if (result === "NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Category not found",
      });
      return;
    }

    if (result === "IN_USE") {
      res.status(409).json({
        success: false,
        message: "This category is used by a package",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export {
  getCategories,
  getPublicCategories,
  addCategory,
  editCategory,
  changeCategoryStatus,
  removeCategory,
};