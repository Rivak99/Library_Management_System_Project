import pool from "../database/database.config.js";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import type { loansType } from "../types/book_types.js";

class LoanModel {
  public static async getLoans(): Promise<loansType[]> {
    const [rows] = await pool.query<RowDataPacket[]>(`
      SELECT
        l.*,
        b.title,
        b.author,
        b.genre,
        b.cover,
        b.reading_days,
        u.username
      FROM loans l
      LEFT JOIN books b ON l.book_id = b.id
      LEFT JOIN users u ON l.user_id = u.id
      WHERE l.status = 'pending'
    `);
    return rows as loansType[];
  }
}
export default LoanModel;
