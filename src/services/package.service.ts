import { getDB } from "../config/database";
import { CateringPackage, MenuItem } from "../types/package";

type PackageData = {
  id: string;
  name: string;
  category: string;
  price: number;
  minGuests: number;
  description: string;
  image?: string;
  additionalInfo?: string;
  menuItems?: MenuItem[];
  managerId?: string;
};

const getAllPackages = async () => {
  const database = getDB();

  return await database
    .collection<CateringPackage>("packages")
    .find({ status: "Active" })
    .toArray();
};

const getPackageById = async (id: string) => {
  const database = getDB();

  return await database
    .collection<CateringPackage>("packages")
    .findOne({ id, status: "Active" });
};

const getManagerPackages = async (managerId: string) => {
  const database = getDB();

  return await database
    .collection<CateringPackage>("packages")
    .find({ managerId })
    .sort({ name: 1 })
    .toArray();
};

const createPackage = async (packageData: PackageData) => {
  const database = getDB();
  const collection = database.collection<CateringPackage>("packages");

  const existingPackage = await collection.findOne({
    id: packageData.id,
  });

  if (existingPackage) {
    throw new Error("A package with this ID already exists");
  }

  const newPackage: CateringPackage = {
    ...packageData,
    menuItems: packageData.menuItems || [],
    status: "Active",
  };

  await collection.insertOne(newPackage);

  return newPackage;
};

const updatePackage = async (
  id: string,
  packageData: Omit<PackageData, "id" | "managerId">,
  managerId?: string
) => {
  const database = getDB();
  const collection = database.collection<CateringPackage>("packages");

  const filter: Record<string, unknown> = { id };

  if (managerId) {
    filter.managerId = managerId;
  }

  const result = await collection.updateOne(filter, {
    $set: packageData,
  });

  if (result.matchedCount === 0) {
    return null;
  }

  return await collection.findOne(filter);
};

const updatePackageStatus = async (
  id: string,
  status: CateringPackage["status"],
  managerId?: string
) => {
  const database = getDB();
  const collection = database.collection<CateringPackage>("packages");

  const filter: Record<string, unknown> = { id };

  if (managerId) {
    filter.managerId = managerId;
  }

  const result = await collection.updateOne(filter, {
    $set: { status },
  });

  if (result.matchedCount === 0) {
    return null;
  }

  return await collection.findOne(filter);
};

const deletePackage = async (
  id: string,
  managerId?: string
) => {
  const database = getDB();

  const packageFilter: Record<string, unknown> = { id };

  if (managerId) {
    packageFilter.managerId = managerId;
  }

  const packageData = await database
    .collection<CateringPackage>("packages")
    .findOne(packageFilter);

  if (!packageData) {
    return false;
  }

  // Keep packages that are already connected to booking history.
  const existingBooking = await database
    .collection("bookings")
    .findOne({ package: packageData.name });

  if (existingBooking) {
    await database.collection<CateringPackage>("packages").updateOne(
      packageFilter,
      { $set: { status: "Inactive" } }
    );

    return true;
  }

  const result = await database
    .collection<CateringPackage>("packages")
    .deleteOne(packageFilter);

  return result.deletedCount > 0;
};

export {
  getAllPackages,
  getPackageById,
  getManagerPackages,
  createPackage,
  updatePackage,
  updatePackageStatus,
  deletePackage,
};