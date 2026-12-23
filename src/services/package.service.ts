
import { getDB } from "../config/database";
import { CateringPackage } from "../types/package";

type PackageData = {
  id: string;
  name: string;
  category: string;
  price: number;
  minGuests: number;
  description: string;
};

const getAllPackages = async () => {
  const database = getDB();

  const packages = await database
    .collection<CateringPackage>("packages")
    .find({ status: "Active" })
    .toArray();

  return packages;
};

const getPackageById = async (id: string) => {
  const database = getDB();

  const packageData = await database
    .collection<CateringPackage>("packages")
    .findOne({
      id,
      status: "Active",
    });

  return packageData;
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
  packageData: Omit<PackageData, "id">
) => {
  const database = getDB();
  const collection = database.collection<CateringPackage>("packages");

  const result = await collection.updateOne(
    { id },
    {
      $set: packageData,
    }
  );

  if (result.matchedCount === 0) {
    return null;
  }

  return await collection.findOne({ id });
};

const updatePackageStatus = async (
  id: string,
  status: CateringPackage["status"]
) => {
  const database = getDB();
  const collection = database.collection<CateringPackage>("packages");

  const result = await collection.updateOne(
    { id },
    {
      $set: { status },
    }
  );

  if (result.matchedCount === 0) {
    return null;
  }

  return await collection.findOne({ id });
};

export {
  getAllPackages,
  getPackageById,
  createPackage,
  updatePackage,
  updatePackageStatus,
};
