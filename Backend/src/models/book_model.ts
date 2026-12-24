import pool from "../database/database.config.js";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import type { bookType } from "../types/book_types.js";

class BookModel {
  public static async getBooks(): Promise<bookType[]> {
    const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM books");
    return rows as bookType[];
  }

  public static async addBook(
    title: string,
    author: string,
    isbn: string,
    genre: string,
    cover: string,
    totalCopies: number,
    availableCopies: number,
    readingDays: number,
  ): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      `
      INSERT INTO books
        (title, author, isbn, genre, cover, total_copies, available_copies, reading_days)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        title,
        author,
        isbn,
        genre,
        cover,
        totalCopies,
        availableCopies,
        readingDays,
      ],
    );
    return result.insertId;
  }

  public static async updateBook(
    id: number,
    title: string,
    author: string,
    isbn: string,
    genre: string,
    cover: string,
    totalCopies: number,
    availableCopies: number,
    readingDays: number,
  ): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      `
      UPDATE books
      SET
        title = ?,
        author = ?,
        isbn = ?,
        genre = ?,
        cover = ?,
        total_copies = ?,
        available_copies = ?,
        reading_days = ?
      WHERE id = ?
      `,
      [
        title,
        author,
        isbn,
        genre,
        cover,
        totalCopies,
        availableCopies,
        readingDays,
        id,
      ],
    );
    return result.affectedRows > 0;
  }

  public static async deleteBook(id: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      "DELETE FROM books WHERE id = ?",
      [id],
    );
    return result.affectedRows > 0;
  }
}

export default BookModel;
