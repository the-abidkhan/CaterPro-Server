
import dotenv from "dotenv";
dotenv.config();

import { randomUUID } from "crypto";
import { connectDB, getDB, closeDB } from "../config/database";
import { CateringCategory } from "../services/category.service";

const seedCategories = async () => {
  try {
    await connectDB();

    const database = getDB();

    const packages = await database
      .collection("packages")
      .find({}, { projection: { category: 1 } })
      .toArray();

    const existingCategories = await database
      .collection<CateringCategory>("categories")
      .find({})
      .toArray();

    const existingNames = new Set(
      existingCategories.map((category) =>
        category.name.trim().toLowerCase()
      )
    );

    const packageCategories = [
      ...new Set(
        packages
          .map((item) =>
            typeof item.category === "string"
              ? item.category.trim()
              : ""
          )
          .filter((name) => name.length > 0)
      ),
    ];

    let addedCount = 0;

    for (const name of packageCategories) {
      if (existingNames.has(name.toLowerCase())) {
        console.log(`Already exists: ${name}`);
        continue;
      }

      const category: CateringCategory = {
        id: `category-${randomUUID()}`,
        name,
        status: "Active",
        createdAt: new Date(),
      };

      await database.collection<CateringCategory>("categories")
        .insertOne(category);

      existingNames.add(name.toLowerCase());
      addedCount++;

      console.log(`Added category: ${name}`);
    }

    console.log("\nCategory migration completed!");
    console.log(`Existing package categories: ${packageCategories.length}`);
    console.log(`New categories added: ${addedCount}`);
  } catch (error) {
    console.error("Category migration failed:", error);
    process.exitCode = 1;
  } finally {
    await closeDB();
  }
};

seedCategories();
