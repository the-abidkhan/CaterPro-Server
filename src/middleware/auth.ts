
import { Request, Response, NextFunction } from "express";
import { ObjectId } from "mongodb";
import { getDB } from "../config/database";

const authUrl =
  process.env.BETTER_AUTH_URL || "http://localhost:5000";

let jwksPromise: Promise<any> | null = null;

const getJwks = async () => {
  if (!jwksPromise) {
    jwksPromise = import("jose").then(({ createRemoteJWKSet }) =>
      createRemoteJWKSet(new URL("/api/auth/jwks", authUrl))
    );
  }

  return jwksPromise;
};

const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authorization = req.headers.authorization;

    let user: any;

    if (authorization?.startsWith("Bearer ")) {
      const token = authorization.slice(7);

      const [{ jwtVerify }, jwks] = await Promise.all([
        import("jose"),
        getJwks(),
      ]);

      const { payload } = await jwtVerify(token, jwks, {
        issuer: authUrl,
        audience: authUrl,
      });

      if (!payload.sub || !ObjectId.isValid(payload.sub)) {
        res.status(401).json({
          success: false,
          message: "Invalid authentication token.",
        });
        return;
      }

      user = await getDB().collection("user").findOne({
        _id: new ObjectId(payload.sub),
      });

      if (!user) {
        res.status(401).json({
          success: false,
          message: "User not found.",
        });
        return;
      }
    } else {
      const [{ fromNodeHeaders }, { getAuth }] = await Promise.all([
        import("better-auth/node"),
        import("../config/auth.js"),
      ]);

      const auth = await getAuth();

      const session = await auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
      });

      if (!session) {
        res.status(401).json({
          success: false,
          message: "Authentication required. Please login first.",
        });
        return;
      }

      user = session.user;
      res.locals.session = session.session;
    }

    if (user.isActive === false) {
      res.status(403).json({
        success: false,
        message: "Your account has been deactivated.",
      });
      return;
    }

    res.locals.user = user;
    next();
  } catch (error) {
    console.error("Authentication error:", error);

    res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token.",
    });
  }
};

export { requireAuth };
