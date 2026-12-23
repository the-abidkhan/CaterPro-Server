
import { Request, Response, NextFunction } from "express";

const authorizeRoles = (...allowedRoles: string[]) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const user = res.locals.user;

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Please login first",
      });
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource",
      });
      return;
    }

    next();
  };
};

const setAuthenticatedCustomer = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const user = res.locals.user;

  if (!user || !user.email) {
    res.status(401).json({
      success: false,
      message: "Customer account information not found",
    });
    return;
  }

  // Store authenticated email instead of trusting the submitted customer name.
  req.body.customer = user.email;

  next();
};

export { authorizeRoles, setAuthenticatedCustomer };
