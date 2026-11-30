import type { NextFunction, Request, Response } from "express";
import createAccountValidator, {
  loginValidator,
} from "../zod_validations/validate_login_and_create_account.js";

export const createAccountMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const result = createAccountValidator.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({
      message: result.error.issues[0]?.message || "Invalid input",
    });
    return;
  }
  next();
};

export const loginMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const result = loginValidator.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({
      message: result.error.issues[0]?.message || "Invalid input",
    });
    return;
  }
  next();
};

export default createAccountMiddleware;
