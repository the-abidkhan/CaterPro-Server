import { getDB } from "../config/database";
import { CateringPackage } from "../types/package";

type PackageData = {
  id: string;
  name: string;
  category: string;
  price: number;
  minGuests: number;
  description: string;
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

  const result = await collection.updateOne(
    filter,
    { $set: packageData }
  );

  if (result.matchedCount === 0) {
    return null;
  }

  return await collection.findOne({ id });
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

  const result = await collection.updateOne(
    filter,
    { $set: { status } }
  );

  if (result.matchedCount === 0) {
    return null;
  }

  return await collection.findOne({ id });
};

const deletePackage = async (
  id: string,
  managerId?: string
) => {
  const database = getDB();
  const collection = database.collection<CateringPackage>("packages");

  const filter: Record<string, unknown> = { id };

  if (managerId) {
    filter.managerId = managerId;
  }

  const result = await collection.deleteOne(filter);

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