
import { Request, Response, NextFunction } from "express";

const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const [{ auth }, { fromNodeHeaders }] = await Promise.all([
      import("../config/auth.mjs"),
      import("better-auth/node"),
    ]);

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

    if (session.user.isActive === false) {
      res.status(403).json({
        success: false,
        message: "Your account has been deactivated.",
      });
      return;
    }

    res.locals.user = session.user;
    res.locals.session = session.session;

    next();
  } catch (error) {
    next(error);
  }
};

export { requireAuth };
