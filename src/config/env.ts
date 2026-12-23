
export const validateEnv = () => {
  const requiredVariables = ["MONGODB_URI"];

  const missingVariables = requiredVariables.filter(
    (variable) => !process.env[variable]
  );

  if (missingVariables.length > 0) {
    throw new Error(
      `Missing environment variables: ${missingVariables.join(", ")}`
    );
  }

  const authSecret = process.env.BETTER_AUTH_SECRET;

  if (!authSecret || authSecret.length < 32) {
    throw new Error(
      "BETTER_AUTH_SECRET must be at least 32 characters long"
    );
  }

  return {
    port: Number(process.env.PORT) || 5000,
    clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
    mongoUri: process.env.MONGODB_URI as string,
    databaseName: process.env.DB_NAME || "caterpro",
    betterAuthUrl:
      process.env.BETTER_AUTH_URL || "http://localhost:5000",
  };
};
