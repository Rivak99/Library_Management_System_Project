import pool from "../database/database.config.js";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import type { loansType, bookType } from "../types/book_types.js";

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
  // Request a book
  public static async getPendingBookIdsByUserId(
    userId: number,
  ): Promise<number[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `
      SELECT book_id
      FROM loans
      WHERE user_id = ?
        AND status = 'pending'
      `,
      [userId],
    );

    return rows.map((row) => Number(row.book_id));
  }
  // request book + cancel request
  public static async requestBook(
    userId: number,
    bookId: number,
  ): Promise<bookType | null | "duplicate"> {
    const [existingRows] = await pool.query<RowDataPacket[]>(
      `
      SELECT id
      FROM loans
      WHERE user_id = ?
        AND book_id = ?
        AND status IN ('pending', 'approved')
      `,
      [userId, bookId],
    );

    if (existingRows.length > 0) {
      return "duplicate";
    }

    const [books] = await pool.query<RowDataPacket[]>(
      `
      SELECT *
      FROM books
      WHERE id = ?
        AND available_copies > 0
        AND total_copies > 0
      `,
      [bookId],
    );

    if (books.length === 0) {
      return null;
    }

    await pool.query<ResultSetHeader>(
      `
      INSERT INTO loans (user_id, book_id, request_date, status)
      VALUES (?, ?, NOW(), 'pending')
      `,
      [userId, bookId],
    );

    await pool.query<ResultSetHeader>(
      `
      UPDATE books
      SET
        available_copies = available_copies - 1
        
      WHERE id = ?
      `,
      [bookId],
    );

    const [updatedRows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM books WHERE id = ?`,
      [bookId],
    );

    return (updatedRows as bookType[])[0] ?? null;
  }

  public static async cancelBook(
    userId: number,
    bookId: number,
  ): Promise<bookType | null> {
    const [deleted] = await pool.query<ResultSetHeader>(
      `
      DELETE FROM loans
      WHERE user_id = ?
        AND book_id = ?
        AND status = 'pending'
      `,
      [userId, bookId],
    );

    if (deleted.affectedRows === 0) {
      return null;
    }

    await pool.query<ResultSetHeader>(
      `
      UPDATE books
      SET
        available_copies = available_copies + 1
       
      WHERE id = ?
      `,
      [bookId],
    );

    const [updatedRows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM books WHERE id = ?`,
      [bookId],
    );

    return (updatedRows as bookType[])[0] ?? null;
  }

  // Approve request + cancel approve

  public static async approveLoan(loanId: number): Promise<loansType | null> {
    const [existingRows] = await pool.query<RowDataPacket[]>(
      `
      SELECT id
      FROM loans
      WHERE id = ?
        AND status = 'pending'
      LIMIT 1
      `,
      [loanId],
    );

    if (existingRows.length === 0) {
      return null;
    }

    await pool.query<ResultSetHeader>(
      `
      UPDATE loans
      SET status = 'approved'
      WHERE id = ?
        AND status = 'pending'
      `,
      [loanId],
    );

    const [updatedRows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM loans WHERE id = ? LIMIT 1`,
      [loanId],
    );

    return (updatedRows as loansType[])[0] ?? null;
  }

  public static async cancelApproval(
    loanId: number,
  ): Promise<loansType | null> {
    const [existingRows] = await pool.query<RowDataPacket[]>(
      `
      SELECT id
      FROM loans
      WHERE id = ?
        AND status = 'approved'
      LIMIT 1
      `,
      [loanId],
    );

    if (existingRows.length === 0) {
      return null;
    }

    await pool.query<ResultSetHeader>(
      `
      UPDATE loans
      SET status = 'pending'
      WHERE id = ?
        AND status = 'approved'
      `,
      [loanId],
    );

    const [updatedRows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM loans WHERE id = ? LIMIT 1`,
      [loanId],
    );

    return (updatedRows as loansType[])[0] ?? null;
  }
  //return loan

  // Return book + update account status if no overdue loans remain
  public static async returnLoan(loanId: number): Promise<loansType | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `
      SELECT *
      FROM loans
      WHERE id = ?
        AND status IN ('approved', 'overdue')
      LIMIT 1
      `,
      [loanId],
    );

    const loan = (rows as loansType[])[0];
    if (!loan) {
      return null;
    }

    await pool.query<ResultSetHeader>(
      `
      UPDATE loans
      SET status = 'returned',
          return_date = NOW()
      WHERE id = ?
        AND status IN ('approved', 'overdue')
      `,
      [loanId],
    );

    await pool.query<ResultSetHeader>(
      `
      UPDATE books
      SET
        available_copies = available_copies + 1
      WHERE id = ?
      `,
      [loan.book_id],
    );

    const [remainingOverdue] = await pool.query<RowDataPacket[]>(
      `
      SELECT id
      FROM loans
      WHERE user_id = ?
        AND status = 'overdue'
      LIMIT 1
      `,
      [loan.user_id],
    );

    if (remainingOverdue.length === 0) {
      await pool.query<ResultSetHeader>(
        `
        UPDATE users
        SET account_status = 'active'
        WHERE id = ?
        `,
        [loan.user_id],
      );
    }

    const [updatedRows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM loans WHERE id = ? LIMIT 1`,
      [loanId],
    );

    return (updatedRows as loansType[])[0] ?? null;
  }
}
export default LoanModel;
