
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

  return await database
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
};

const isLastActiveAdmin = async (userId: string) => {
  const collection = getDB().collection("user");
  const user = await collection.findOne(getUserIdFilter(userId) as never);

  if (!user || user.role !== "admin" || user.isActive === false) {
    return false;
  }

  const otherAdminFilter = {
    role: "admin",
    isActive: { $ne: false },
    _id: {
      $nin: getUserIdFilter(userId)._id.$in,
    },
  };

  const otherActiveAdmins = await collection.countDocuments(
    otherAdminFilter as never
  );

  return otherActiveAdmins === 0;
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
  isLastActiveAdmin,
  updateUserRole,
  updateUserStatus,
};
