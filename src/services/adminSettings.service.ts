
import { getDB } from "../config/database";

type PlatformSettings = {
  platformName: string;
  contactEmail: string;
  contactPhone: string;
  maintenanceMode: boolean;
  updatedAt: Date;
};

const defaultSettings: PlatformSettings = {
  platformName: "CaterPro",
  contactEmail: "",
  contactPhone: "",
  maintenanceMode: false,
  updatedAt: new Date(),
};

const getPlatformSettings = async () => {
  const database = getDB();
  const collection = database.collection("settings");

  let settings = await collection.findOne({
    id: "platform",
  });

  if (!settings) {
    await collection.insertOne({
      id: "platform",
      ...defaultSettings,
    });

    settings = await collection.findOne({
      id: "platform",
    });
  }

  return settings;
};

const updatePlatformSettings = async (
  settingsData: Partial<PlatformSettings>
) => {
  const database = getDB();
  const collection = database.collection("settings");

  await collection.updateOne(
    { id: "platform" },
    {
      $set: {
        ...settingsData,
        updatedAt: new Date(),
      },
    },
    { upsert: true }
  );

  return await collection.findOne({
    id: "platform",
  });
};

export {
  getPlatformSettings,
  updatePlatformSettings,
};
