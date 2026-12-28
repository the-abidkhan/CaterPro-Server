
import { getDB } from "./database";

let authInstance: any = null;
let authPromise: Promise<any> | null = null;

export const getAuth = async (): Promise<any> => {
  if (authInstance) {
    return authInstance;
  }

  if (!authPromise) {
    authPromise = (async () => {
      const [{ betterAuth }, { mongodbAdapter }, { jwt }] =
        await Promise.all([
          import("better-auth"),
          import("@better-auth/mongo-adapter"),
          import("better-auth/plugins"),
        ]);

      return betterAuth({
        database: mongodbAdapter(getDB()),

        baseURL:
          process.env.BETTER_AUTH_URL || "http://localhost:5000",

        secret: process.env.BETTER_AUTH_SECRET,

        trustedOrigins: [
          process.env.CLIENT_URL || "http://localhost:3000",
        ],

        advanced: {
          defaultCookieAttributes: {
            sameSite: "none",
            secure: true,
          },
        },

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
    })();
  }

  try {
    authInstance = await authPromise;
    return authInstance;
  } catch (error) {
    authPromise = null;
    throw error;
  }
};
