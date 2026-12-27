
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

const databaseModule = require("./database.js") as typeof import("./database.js");

let authInstance: any = null;

export const getAuth = () => {
  if (!authInstance) {
    authInstance = betterAuth({
      database: mongodbAdapter(databaseModule.getDB()),

      baseURL:
        process.env.BETTER_AUTH_URL || "http://localhost:5000",

      secret: process.env.BETTER_AUTH_SECRET,

      trustedOrigins: [
        process.env.CLIENT_URL || "http://localhost:3000",
      ],

      plugins: [jwt()],

      emailAndPassword: {
        enabled: true,
      },

      socialProviders: {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID || "",
          clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
        },
      },

      user: {
        additionalFields: {
          role: {
            type: "string",
            required: false,
            defaultValue: "customer",
            input: false,
          },
          isActive: {
            type: "boolean",
            required: false,
            defaultValue: true,
            input: false,
          },
          phone: {
            type: "string",
            required: false,
          },
          location: {
            type: "string",
            required: false,
          },
        },
      },
    });
  }

  return authInstance;
};
