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

  public static async getUserByUsername(
    username: string,
  ): Promise<UserType | undefined> {
    return await UserModel.getUserByUsername(username);
  }

  public static async getUserById(id: number): Promise<UserType | 404 | 500> {
    try {
      const user = await UserModel.getUserById(id);
      if (!user) {
        return 404;
      }
      return user;
    } catch (error) {
      console.error("Error : ", error);
      return 500;
    }
  }

  public static async getUserProfile(
    id: number,
  ): Promise<UserType | 404 | 500> {
    try {
      const user = await UserModel.getUserById(id);
      if (!user) {
        return 404;
      }
      return user;
    } catch (error) {
      console.error("Error:", error);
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
        username,
        email,
        hashedPassword,
        id,
      );

      if (!updated) {
        return 404;
      }

      return 201;
    } catch (error: any) {
      if (error?.code === "ER_DUP_ENTRY") {
        return 403;
      }

      console.error("Error ", error);
      return 500;
    }
  }

  public static async getAllUsers(): Promise<UserType[] | 404 | 500> {
    try {
      const users = await UserModel.getAllusers();
      if (!users) {
        return 404;
      }
      return users;
    } catch (error) {
      console.error("Error : ", error);
      return 500;
    }
  }

  public static async addUser(
    username: string,
    email: string,
    password: string,
    role: number,
    account_status: string,
  ): Promise<number> {
    const hashed_password = await BcryptUtils.hashPassword(password);
    if (!username) {
      throw new Error("Username is required.");
    }

    if (!password) {
      throw new Error("Password is required.");
    }
    if (!email) {
      throw new Error("Email is required.");
    }

    const created = await UserModel.AddUser(
      username,
      email,
      hashed_password,
      role,
      account_status,
    );
    return created ? 201 : 500;
  }

  public static async updateUser(
    id: number,
    username: string,
    email: string,
    password: string,
    role: number,
    account_status: string,
  ): Promise<number> {
    try {
      const SALT_ROUNDS = Number(process.env.SALT_ROUNDS) || 10;
      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

      const updated = await UserModel.updateUser(
        id,
        username,
        email,
        hashedPassword,
        role,
        account_status,
      );

      if (!updated) {
        return 404;
      }

      return 200;
    } catch (error: any) {
      if (error?.code === "ER_DUP_ENTRY") {
        return 403;
      }

      console.error("Error", error);
      return 500;
    }
  }

  public static async deleteUserById(id: number): Promise<500 | boolean> {
    try {
      if (!id) {
        throw new Error("Invalid user id");
      }

      return await UserModel.deleteUserById(id);
    } catch (error) {
      if (error instanceof Error && error.message.includes("Invalid")) {
        throw error;
      }
      console.error("Error :", error);
      return 500;
    }
  }
}

export default UserService;
