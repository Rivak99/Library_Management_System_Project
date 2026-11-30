import pool from "../database/database.config.js";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import type { UserType } from "../types/user_types.js";
class UserModel {
  public static async getUserByUsername(
    username: string,
  ): Promise<UserType | undefined> {
    const [rows] = await pool.query<RowDataPacket[]>(
      "Select * from users where username=? LIMIT 1",
      [username],
    );
    return rows[0] as UserType;
  }
  public static async getUserById(
    id: number,
  ): Promise<Omit<UserType, "password"> | undefined> {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id, username, email, role, account_status FROM users WHERE id = ? LIMIT 1",
      [id],
    );
    return rows[0] as Omit<UserType, "password"> | undefined;
  }

  public static async createAccount(
    username: string,
    email: string,
    password: string,
  ): Promise<boolean | number> {
    const [result] = await pool.query<ResultSetHeader>(
      "Insert into users(username,email,password)VALUES(?,?,?)",
      [username, email, password],
    );
    return result.affectedRows > 0;
  }
  public static async updateProfile(
    username: string,
    email: string,
    hashedPassword: string,
    id: number,
  ): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      "UPDATE users SET username = ?, email = ?, password = ? WHERE id = ?",
      [username, email, hashedPassword, id],
    );

    return result.affectedRows > 0;
  }
}
export default UserModel;
