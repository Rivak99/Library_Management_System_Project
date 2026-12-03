import JwtUtils from "../utils/token_utils.js";
import type { JwtPayload } from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";

const authMiddleware = (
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
export default authMiddleware;
