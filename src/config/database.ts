
import { MongoClient, Db } from "mongodb";

let client: MongoClient;
let database: Db;

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      throw new Error("MONGODB_URI is missing in .env file");
    }

    client = new MongoClient(uri);

    await client.connect();

    database = client.db(process.env.DB_NAME || "caterpro");

    console.log("MongoDB connected successfully!");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    throw error;
  }
};

const getDB = () => {
  if (!database) {
    throw new Error("Database is not connected");
  }

  return database;
};

export { connectDB, getDB };
