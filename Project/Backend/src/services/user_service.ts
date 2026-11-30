import UserModel from "../models/user_model.js";
import type { UserType } from "../types/user_types.js";
import BcryptUtils from "../utils/bcrypt_utils.js";
import JWTUtils from "../utils/token_utils.js";
import bcrypt from "bcrypt";

class UserService {
  public static async login(
    username: string,
    password: string,
  ): Promise<401 | string> {
    const user = await UserModel.getUserByUsername(username);
    if (!user) {
      return 401;
    }

    const password_result = await BcryptUtils.comparePasswords(
      password,
      user.password,
    );
    if (!password_result) {
      return 401;
    }
    return JWTUtils.signToken({
      id: user.id,
    });
  }

  public static async getUserById(
    id: number,
  ): Promise<Omit<UserType, "password"> | 404 | 500> {
    try {
      const user = await UserModel.getUserById(id);
      if (!user) {
        return 404;
      }
      return user;
    } catch (error) {
      console.error("Error in UserService.getUserById:", error);
      return 500;
    }
  }
  public static async getUserProfile(
    id: number,
  ): Promise<Omit<UserType, "password"> | 404 | 500> {
    try {
      const user = await UserModel.getUserById(id);
      if (!user) {
        return 404;
      }
      return user;
    } catch (error) {
      console.error("Error in UserService.getUserProfile:", error);
      return 500;
    }
  }
  public static async createAccount(
    username: string,
    email: string,
    password: string,
  ): Promise<number> {
    const user: UserType | undefined =
      await UserModel.getUserByUsername(username);
    if (user) {
      return 403;
    }

    const hashed_password = await BcryptUtils.hashPassword(password);
    await UserModel.createAccount(username, email, hashed_password);
    return 201;
  }

  public static async updateProfile(
    username: string,
    email: string,
    password: string,
    id: number,
  ): Promise<number> {
    try {
      const SALT_ROUNDS = Number(process.env.SALT_ROUNDS) || 10;
      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

      const updated = await UserModel.updateProfile(
        username.trim(),
        email.trim(),
        hashedPassword,
        id,
      );

      if (!updated) {
        return 404;
      }

      return 200;
    } catch (error: any) {
      if (error?.code === "ER_DUP_ENTRY") {
        return 403;
      }

      console.error("Error in UserService.updateProfile:", error);
      return 500;
    }
  }
}
export default UserService;
