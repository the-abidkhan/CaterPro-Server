
import { Request, Response, NextFunction } from "express";
import {
  getPlatformSettings,
  updatePlatformSettings,
} from "../services/adminSettings.service";

const getSettings = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const settings = await getPlatformSettings();

    res.status(200).json({
      success: true,
      message: "Platform settings retrieved successfully",
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};

const updateSettings = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const body = req.body || {};

    const settingsData: Record<string, string | boolean> = {};

    if (body.platformName !== undefined) {
      if (
        typeof body.platformName !== "string" ||
        !body.platformName.trim() ||
        body.platformName.trim().length > 100
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid platform name",
        });
        return;
      }

      settingsData.platformName = body.platformName.trim();
    }

    if (body.contactEmail !== undefined) {
      if (typeof body.contactEmail !== "string") {
        res.status(400).json({
          success: false,
          message: "Invalid contact email",
        });
        return;
      }

      const contactEmail = body.contactEmail.trim();

      if (
        contactEmail &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid contact email",
        });
        return;
      }

      settingsData.contactEmail = contactEmail;
    }

    if (body.contactPhone !== undefined) {
      if (
        typeof body.contactPhone !== "string" ||
        body.contactPhone.trim().length > 30
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid contact phone",
        });
        return;
      }

      settingsData.contactPhone = body.contactPhone.trim();
    }

    if (body.maintenanceMode !== undefined) {
      if (typeof body.maintenanceMode !== "boolean") {
        res.status(400).json({
          success: false,
          message: "maintenanceMode must be true or false",
        });
        return;
      }

      settingsData.maintenanceMode = body.maintenanceMode;
    }

    if (Object.keys(settingsData).length === 0) {
      res.status(400).json({
        success: false,
        message: "Provide at least one valid setting to update",
      });
      return;
    }

    const settings = await updatePlatformSettings(settingsData);

    res.status(200).json({
      success: true,
      message: "Platform settings updated successfully",
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};

export { getSettings, updateSettings };
