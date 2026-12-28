import { getDB } from "../config/database";

export interface CateringCategory {
  id: string;
  name: string;
  status: "Active" | "Inactive";
  createdAt: Date;
}

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getAllCategories = async () => {
  const database = getDB();

  return database
    .collection<CateringCategory>("categories")
    .find({})
    .sort({ name: 1 })
    .toArray();
};

const getActiveCategories = async () => {
  const database = getDB();

  return database
    .collection<CateringCategory>("categories")
    .find({ status: "Active" })
    .sort({ name: 1 })
    .toArray();
};

const createCategory = async (name: string) => {
  const database = getDB();
  const collection =
    database.collection<CateringCategory>("categories");

  const existing = await collection.findOne({
    name: { $regex: `^${escapeRegex(name)}$`, $options: "i" },
  });

  if (existing) {
    return "DUPLICATE" as const;
  }

  const category: CateringCategory = {
    id: `category-${Date.now()}`,
    name,
    status: "Active",
    createdAt: new Date(),
  };

  await collection.insertOne(category);
  return category;
};

const updateCategory = async (id: string, name: string) => {
  const database = getDB();
  const collection =
    database.collection<CateringCategory>("categories");

  const existing = await collection.findOne({
    name: { $regex: `^${escapeRegex(name)}$`, $options: "i" },
    id: { $ne: id },
  });

  if (existing) {
    return "DUPLICATE" as const;
  }

  const result = await collection.updateOne(
    { id },
    { $set: { name } }
  );

  if (!result.matchedCount) return null;

  return collection.findOne({ id });
};

const updateCategoryStatus = async (
  id: string,
  status: "Active" | "Inactive"
) => {
  const database = getDB();
  const collection =
    database.collection<CateringCategory>("categories");

  const result = await collection.updateOne(
    { id },
    { $set: { status } }
  );

  if (!result.matchedCount) return null;

  return collection.findOne({ id });
};

const deleteCategory = async (id: string) => {
  const database = getDB();

  const category = await database
    .collection<CateringCategory>("categories")
    .findOne({ id });

  if (!category) return "NOT_FOUND";

  const usedByPackage = await database
    .collection("packages")
    .findOne({ category: category.name });

  if (usedByPackage) return "IN_USE";

  await database.collection("categories").deleteOne({ id });

  return "DELETED";
};

export {
  getAllCategories,
  getActiveCategories,
  createCategory,
  updateCategory,
  updateCategoryStatus,
  deleteCategory,
};