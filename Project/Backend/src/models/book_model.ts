import pool from "../database/database.config.js";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import type { genreType, bookType, loansType } from "../types/book_types.js";

class BookModel {
  public static async getGenres(): Promise<genreType[]> {
    const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM genre");
    return rows as genreType[];
  }

  public static async getBooks(): Promise<bookType[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM books WHERE available_copies > 0",
    );
    return rows as bookType[];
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
export default BookModel;
