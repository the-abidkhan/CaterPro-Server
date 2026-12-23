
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

  return {
    port: Number(process.env.PORT) || 5000,
    clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
    mongoUri: process.env.MONGODB_URI as string,
    databaseName: process.env.DB_NAME || "caterpro",
  };
};
