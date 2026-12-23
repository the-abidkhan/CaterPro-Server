
import { getDB } from "../config/database";
import { CateringPackage } from "../types/package";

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

export { getAllPackages, getPackageById };
