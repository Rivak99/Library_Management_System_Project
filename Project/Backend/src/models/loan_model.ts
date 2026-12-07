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
    `);
    return rows as loansType[];
  }
  public static async getBorrowedBooksByUserId(
    userId: number,
  ): Promise<loansType[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `
    SELECT
      l.id AS loan_id,
      l.request_date,
      l.borrow_date,
      l.due_date,
      l.return_date,
      l.status,
      b.id AS book_id,
      b.title,
      b.author,
      b.genre,
      b.cover,
      b.reading_days
    FROM loans l
    INNER JOIN books b ON l.book_id = b.id
    WHERE l.user_id = ?
      AND l.status = 'approved'
     
    ORDER BY l.request_date DESC, l.id DESC
    `,
      [userId],
    );

    return rows as loansType[];
  }
}
export default LoanModel;
