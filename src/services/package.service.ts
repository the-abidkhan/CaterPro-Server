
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

type PackageQuery = {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page: number;
  limit: number;
};

const getAllPackages = async (query: PackageQuery) => {
  const database = getDB();
  const collection = database.collection<CateringPackage>("packages");

  const filter: Record<string, unknown> = {
    status: "Active",
  };

  if (query.search) {
    const searchText = query.search.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    filter.$or = [
      { name: { $regex: searchText, $options: "i" } },
      { category: { $regex: searchText, $options: "i" } },
      { description: { $regex: searchText, $options: "i" } },
    ];
  }

  if (query.category) {
    filter.category = query.category;
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};

    if (query.minPrice !== undefined) {
      priceFilter.$gte = query.minPrice;
    }

    if (query.maxPrice !== undefined) {
      priceFilter.$lte = query.maxPrice;
    }

    filter.price = priceFilter;
  }

  const sortOptions: Record<string, Record<string, 1 | -1>> = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    "price-low": { price: 1 },
    "price-high": { price: -1 },
    name: { name: 1 },
  };

  const sortOption = sortOptions[query.sort || "newest"] || {
    createdAt: -1,
  };

  const skip = (query.page - 1) * query.limit;

  const [packages, totalPackages, categories] = await Promise.all([
    collection
      .find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(query.limit)
      .toArray(),

    collection.countDocuments(filter),

    collection.distinct("category", { status: "Active" }),
  ]);

  return {
    packages,
    categories: categories.sort(),
    pagination: {
      currentPage: query.page,
      limit: query.limit,
      totalPackages,
      totalPages: Math.ceil(totalPackages / query.limit),
    },
  };
};

const getPackageById = async (id: string) => {
  const database = getDB();

  const packageData = await database
    .collection<CateringPackage>("packages")
    .findOne({ id, status: "Active" });

  if (!packageData) {
    return null;
  }

  let manager = null;

  if (packageData.managerId) {
    const managerData = await database.collection("user").findOne(
      { id: packageData.managerId },
      {
        projection: {
          _id: 0,
          id: 1,
          name: 1,
          email: 1,
          image: 1,
          phone: 1,
        },
      }
    );

    if (managerData) {
      manager = {
        id: managerData.id,
        name: managerData.name,
        email: managerData.email,
        image: managerData.image,
        phone: managerData.phone,
      };
    }
  }

  return {
    ...packageData,
    manager,
  };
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
    createdAt: new Date(),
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
