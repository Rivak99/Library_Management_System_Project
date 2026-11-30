import type { NextFunction, Request, Response } from "express";
import type { updateProfileDto } from "../zod_validations/validate_update_profile.js";
import updateProfileValidator from "../zod_validations/validate_update_profile.js";
import JwtUtils from "../utils/token_utils.js";
import type { JwtPayload } from "jsonwebtoken";

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const token = req.cookies?.token;

  if (!token) {
    res.status(401).json({
      message: "Unauthorized",
    });
    return;
  }

  try {
    const decoded = JwtUtils.verifyToken(token) as JwtPayload | string;

    if (!decoded || typeof decoded === "string" || !decoded.id) {
      res.status(401).json({
        message: "Unauthorized",
      });
      return;
    }

    const userId = Number(decoded.id);
    if (!userId || Number.isNaN(userId) || userId <= 0) {
      res.status(401).json({
        message: "Unauthorized",
      });
      return;
    }

    (req as any).user = { id: userId };

    next();
  } catch {
    res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};
const updateProfileMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const data: updateProfileDto = req.body;
  const result = updateProfileValidator.safeParse(data);

  if (!result.success) {
    res.status(400).json({
      message: result.error.issues[0]?.message,
    });
    return;
  }

  next();
};

export default updateProfileMiddleware;
