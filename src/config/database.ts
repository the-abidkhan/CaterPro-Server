import { MongoClient, Db } from "mongodb";

let client: MongoClient | null = null;
let database: Db | null = null;
let connectionPromise: Promise<void> | null = null;

const connectDB = async (): Promise<void> => {
  if (database) {
    return;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = (async () => {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      throw new Error("MONGODB_URI is missing");
    }

    const newClient = new MongoClient(uri);

    try {
      await newClient.connect();

      const newDatabase = newClient.db(
        process.env.DB_NAME || "caterpro"
      );

      await newDatabase.command({ ping: 1 });

      client = newClient;
      database = newDatabase;

      console.log("MongoDB connected successfully!");
    } catch (error) {
      await newClient.close().catch(() => {});
      throw error;
    }
  })();

  try {
    await connectionPromise;
  } catch (error) {
    connectionPromise = null;
    throw error;
  }
};

const getDB = (): Db => {
  if (!database) {
    throw new Error("Database is not connected");
  }

  return database;
};

const closeDB = async (): Promise<void> => {
  if (client) {
    await client.close();
  }

  client = null;
  database = null;
  connectionPromise = null;

  console.log("MongoDB connection closed.");
};

export { connectDB, getDB, closeDB };