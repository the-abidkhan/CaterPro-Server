import { ObjectId } from "mongodb";
import { getDB } from "../config/database";

type UserRole = "customer" | "manager" | "admin";

const getUserIdFilter = (userId: string) => {
  const ids: (string | ObjectId)[] = [userId];

  if (ObjectId.isValid(userId)) {
    ids.push(new ObjectId(userId));
  }

  return {
    _id: { $in: ids },
  };
};

const getAllUsers = async () => {
  const database = getDB();

  const users = await database
    .collection("user")
    .find(
      {},
      {
        projection: {
          name: 1,
          email: 1,
          role: 1,
          isActive: 1,
          createdAt: 1,
        },
      }
    )
    .sort({ createdAt: -1 })
    .toArray();

  return users;
};

const updateUserRole = async (
  userId: string,
  role: UserRole
) => {
  const collection = getDB().collection("user");
  const userFilter = getUserIdFilter(userId);

  const result = await collection.updateOne(
    userFilter as never,
    { $set: { role } }
  );

  if (result.matchedCount === 0) {
    return null;
  }

  return await collection.findOne(
    userFilter as never,
    {
      projection: {
        name: 1,
        email: 1,
        role: 1,
        isActive: 1,
        createdAt: 1,
      },
    }
  );
};

const updateUserStatus = async (
  userId: string,
  isActive: boolean
) => {
  const collection = getDB().collection("user");
  const userFilter = getUserIdFilter(userId);

  const result = await collection.updateOne(
    userFilter as never,
    { $set: { isActive } }
  );

  if (result.matchedCount === 0) {
    return null;
  }

  return await collection.findOne(
    userFilter as never,
    {
      projection: {
        name: 1,
        email: 1,
        role: 1,
        isActive: 1,
        createdAt: 1,
      },
    }
  );
};

export {
  getAllUsers,
  updateUserRole,
  updateUserStatus,
};