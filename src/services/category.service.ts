
import { getDB } from "../config/database";

export interface CateringCategory {
  id: string;
  name: string;
  status: "Active" | "Inactive";
  createdAt: Date;
}

const getAllCategories = async () => {
  const database = getDB();

  return database
    .collection<CateringCategory>("categories")
    .find({})
    .sort({ name: 1 })
    .toArray();
};

const createCategory = async (name: string) => {
  const database = getDB();
  const collection =
    database.collection<CateringCategory>("categories");

  const existing = await collection.findOne({
    name: { $regex: `^${name}$`, $options: "i" },
  });

  if (existing) {
    throw new Error("Category already exists");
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
    name: { $regex: `^${name}$`, $options: "i" },
    id: { $ne: id },
  });

  if (existing) {
    throw new Error("Category name already exists");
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
  createCategory,
  updateCategory,
  updateCategoryStatus,
  deleteCategory,
};
