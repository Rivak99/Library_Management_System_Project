import { type Request, type Response } from "express";
import UserService from "../services/user_service.js";

import type { updateProfileDto } from "../zod_validations/validate_update_profile.js";
import type {
  createAccountDto,
  loginDto,
} from "../zod_validations/validate_login_and_create_account.js";
import UserModel from "../models/user_model.js";
class UserController {
  public static createAccount = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const { username, email, password }: createAccountDto = req.body;
      const result = await UserService.createAccount(username, email, password);

      if (result === 403 || result === 409) {
        res.status(409).json({
          field: "username",
          message: "username is taken",
        });
        return;
      }

      if (result === 400) {
        res.status(400).json({
          message: "Invalid account details",
        });
        return;
      }

      if (result >= 200 && result < 300) {
        res.status(result).json({
          message: "Account created successfully",
        });
        return;
      }

      res.status(result || 500).json({
        message: "Failed to create account",
      });
    } catch (err: any) {
      if (err?.code === "ER_DUP_ENTRY") {
        const details =
          `${err?.sqlMessage || ""} ${err?.message || ""}`.toLowerCase();

        if (details.includes("email")) {
          res.status(409).json({
            field: "email",
            message: "email is taken",
          });
          return;
        }

        res.status(409).json({
          field: "username",
          message: "username is taken",
        });
        return;
      }

      console.error("Error in createAccount:", err);
      res.status(500).json({
        message: "Internal server error",
      });
    }
  };

  public static login = async (req: Request, res: Response): Promise<void> => {
    try {
      const { username, password }: loginDto = req.body;
      const result = await UserService.login(username, password);

      if (result === 401) {
        res.status(401).json({
          message: "Wrong username or password",
        });
        return;
      }

      const user = await UserModel.getUserByUsername(username);

      res.cookie("token", result, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000,
        secure: process.env.NODE_ENV === "production",
      });

      res.status(200).json({
        message: "Login successful",
        role: user?.role,
        username: user?.username,
        status: user?.account_status,
      });
    } catch (err) {
      console.error("Error in login:", err);
      res.status(500).json({
        message: "Internal server error",
      });
    }
  };
  public static logout = async (
    _req: Request,
    res: Response,
  ): Promise<void> => {
    res.clearCookie("token", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });

    res.status(200).json({
      message: "Logged out successfully",
    });
  };
  public static updateProfile = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const { username, email, password, id }: updateProfileDto = req.body;
      const trimmedUsername = username.trim();
      const trimmedEmail = email.trim();
      const userId = Number((req as any).user?.id ?? id);

      if (!userId || Number.isNaN(userId) || userId <= 0) {
        res.status(400).json({
          message: "Valid user id is required",
        });
        return;
      }

      const result = await UserService.updateProfile(
        trimmedUsername,
        trimmedEmail,
        password,
        userId,
      );

      if (result === 500) {
        res.status(500).json({
          message: "Couldn't update user profile",
        });
        return;
      }

      if (result === 403) {
        res.status(403).json({
          message: "Username or email taken",
        });
        return;
      }

      if (result === 404) {
        res.status(404).json({
          message: "User not found",
        });
        return;
      }

      res.status(200).json({
        message: "Profile updated",
        username: trimmedUsername,
        email: trimmedEmail,
      });
    } catch (error) {
      console.error("Error in updateProfile:", error);
      res.status(500).json({
        message: "Couldn't update user profile",
      });
    }
  };

  public static getUserProfile = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const rawId = (req as any).user?.id ?? req.query.id ?? req.params.id;
      const id = Number(rawId);

      if (!rawId || Number.isNaN(id) || id <= 0) {
        res.status(401).json({
          message: "Unauthorized",
        });
        return;
      }

      const result = await UserService.getUserProfile(id);

      if (result === 404) {
        res.status(404).json({
          message: "User not found",
        });
        return;
      }

      if (result === 500) {
        res.status(500).json({
          message: "Internal server error",
        });
        return;
      }

      res.status(200).json({
        id: result.id,
        username: result.username,
        email: result.email,
        role: result.role,
      });
    } catch (err) {
      console.error("Error in getUserProfile:", err);
      res.status(500).json({
        message: "Internal server error",
      });
    }
  };

  public static getUserById = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const rawId = req.params.id ?? (req as any).user?.id;
      const id = Number(rawId);

      if (!rawId || Number.isNaN(id) || id <= 0) {
        res.status(400).json({
          message: "Valid user id is required",
        });
        return;
      }

      const result = await UserService.getUserById(id);

      if (result === 404) {
        res.status(404).json({
          message: "User not found",
        });
        return;
      }

      if (result === 500) {
        res.status(500).json({
          message: "Internal server error",
        });
        return;
      }

      res.status(200).json({
        id: result.id,
        username: result.username,
        email: result.email,
        role: result.role,
        status: result.account_status,
      });
    } catch (err) {
      console.error("Error in getUserById:", err);
      res.status(500).json({
        message: "Internal server error",
      });
    }
  };
}

export default UserController;
