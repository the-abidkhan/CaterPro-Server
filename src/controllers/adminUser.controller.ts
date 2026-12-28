
import { Request, Response, NextFunction } from "express";
import {
  getAllUsers,
  isLastActiveAdmin,
  updateUserRole,
  updateUserStatus,
} from "../services/adminUser.service";

const getUsers = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const users = await getAllUsers();

    res.status(200).json({
      success: true,
      message: "Users retrieved successfully",
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

const changeUserRole = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.params.id;
    const { role } = req.body || {};

    const allowedRoles = ["customer", "manager", "admin"];

    if (typeof userId !== "string" || !userId.trim()) {
      res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
      return;
    }

    if (
      typeof role !== "string" ||
      !allowedRoles.includes(role)
    ) {
      res.status(400).json({
        success: false,
        message: "Role must be customer, manager or admin",
      });
      return;
    }

    const currentUser = res.locals.user;
    const currentUserId = String(
      currentUser?.id ?? currentUser?._id ?? ""
    );

    if (userId === currentUserId) {
      res.status(400).json({
        success: false,
        message: "You cannot change your own role",
      });
      return;
    }

    if (
      role !== "admin" &&
      await isLastActiveAdmin(userId)
    ) {
      res.status(400).json({
        success: false,
        message: "The last active admin cannot be demoted",
      });
      return;
    }

    const user = await updateUserRole(
      userId,
      role as "customer" | "manager" | "admin"
    );

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "User role updated successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const changeUserStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.params.id;
    const { isActive } = req.body || {};

    if (typeof userId !== "string" || !userId.trim()) {
      res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
      return;
    }

    if (typeof isActive !== "boolean") {
      res.status(400).json({
        success: false,
        message: "isActive must be true or false",
      });
      return;
    }

    const currentUser = res.locals.user;
    const currentUserId = String(
      currentUser?.id ?? currentUser?._id ?? ""
    );

    if (userId === currentUserId && !isActive) {
      res.status(400).json({
        success: false,
        message: "You cannot deactivate your own account",
      });
      return;
    }

    if (
      !isActive &&
      await isLastActiveAdmin(userId)
    ) {
      res.status(400).json({
        success: false,
        message: "The last active admin cannot be deactivated",
      });
      return;
    }

    const user = await updateUserStatus(userId, isActive);

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: `User account ${
        isActive ? "activated" : "deactivated"
      } successfully`,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export {
  getUsers,
  changeUserRole,
  changeUserStatus,
};
