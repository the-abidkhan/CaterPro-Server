
import { getDB } from "../config/database";
import { CateringPackage } from "../types/package";

const getAllPackagesForAdmin = async () => {
  const database = getDB();

  const packages = await database
    .collection<CateringPackage>("packages")
    .find({})
    .sort({ name: 1 })
    .toArray();

  return packages;
};

export { getAllPackagesForAdmin };
