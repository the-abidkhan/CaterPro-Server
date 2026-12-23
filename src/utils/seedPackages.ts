
import dotenv from "dotenv";
dotenv.config();

import { connectDB, getDB, closeDB } from "../config/database";
import { CateringPackage } from "../types/package";

const defaultPackages: CateringPackage[] = [
  {
    id: "wedding",
    name: "Luxury Wedding",
    category: "Wedding",
    price: 1200,
    minGuests: 100,
    description: "Premium wedding catering service.",
    status: "Active",
  },
  {
    id: "corporate",
    name: "Corporate Catering",
    category: "Corporate",
    price: 800,
    minGuests: 30,
    description: "Professional corporate event catering.",
    status: "Active",
  },
  {
    id: "birthday",
    name: "Birthday Party",
    category: "Birthday",
    price: 650,
    minGuests: 20,
    description: "Special catering for birthday celebrations.",
    status: "Active",
  },
  {
    id: "outdoor",
    name: "Outdoor Catering",
    category: "Outdoor",
    price: 900,
    minGuests: 50,
    description: "Outdoor event catering service.",
    status: "Inactive",
  },
];

const seedPackages = async () => {
  try {
    await connectDB();

    const database = getDB();
    const collection = database.collection<CateringPackage>("packages");

    for (const packageData of defaultPackages) {
      await collection.updateOne(
        { id: packageData.id },
        { $setOnInsert: packageData },
        { upsert: true }
      );
    }

    console.log("Default packages seeded successfully!");
  } catch (error) {
    console.error("Package seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await closeDB();
  }
};

seedPackages();
