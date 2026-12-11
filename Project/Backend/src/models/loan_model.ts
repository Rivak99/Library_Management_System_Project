import pool from "../database/database.config.js";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import type { loansType, bookType } from "../types/book_types.js";

class LoanModel {
  // get all loans
  public static async getLoans(): Promise<loansType[]> {
    const [rows] = await pool.query<RowDataPacket[]>(`
      SELECT
        l.*,
        CASE
          WHEN l.borrow_date IS NOT NULL
          THEN DATE_ADD(l.borrow_date, INTERVAL b.reading_days DAY)
          ELSE l.due_date
        END AS due_date,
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

  // Each user can see his borrowed books
  // to try the overdue status
  /* SET l.status = 'overdue',
          l.due_date = IF(
            l.borrow_date IS NOT NULL,
           DATE_SUB(DATE_ADD(l.borrow_date, INTERVAL b.reading_days DAY), INTERVAL 10 DAY),
            DATE_SUB(l.due_date, INTERVAL 10 DAY)
          )*/
  public static async getBorrowedBooksByUserId(
    userId: number,
  ): Promise<loansType[]> {
    await pool.query<ResultSetHeader>(
      `
      UPDATE loans l
      INNER JOIN books b ON l.book_id = b.id
      SET l.status = 'overdue',
          l.due_date = IF(
            l.borrow_date IS NOT NULL,
           DATE_SUB(DATE_ADD(l.borrow_date, INTERVAL b.reading_days DAY), INTERVAL 10 DAY),
            DATE_SUB(l.due_date, INTERVAL 10 DAY)
          )
      WHERE l.user_id = ?
        AND l.status = 'approved'
        AND IF(
          l.borrow_date IS NOT NULL,
          DATE_SUB(DATE_ADD(l.borrow_date, INTERVAL b.reading_days DAY), INTERVAL 10 DAY),
          DATE_SUB(l.due_date, INTERVAL 10 DAY)
        ) < NOW()
      `,
      [userId],
    );

    const [overdueRows] = await pool.query<RowDataPacket[]>(
      `
      SELECT id
      FROM loans
      WHERE user_id = ?
        AND status = 'overdue'
      LIMIT 1
      `,
      [userId],
    );

    if (overdueRows.length > 0) {
      await pool.query<ResultSetHeader>(
        `
        UPDATE users
        SET account_status = 'suspended'
        WHERE id = ?
        `,
        [userId],
      );
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      `
      SELECT
        l.id AS loan_id,
        l.request_date,
        l.borrow_date,
        CASE
          WHEN l.borrow_date IS NOT NULL
          THEN DATE_ADD(l.borrow_date, INTERVAL b.reading_days DAY)
          ELSE l.due_date
        END AS due_date,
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
        AND l.status IN ('approved', 'overdue')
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
    const [result] = await pool.query<ResultSetHeader>(
      `
      UPDATE loans l
      INNER JOIN books b ON l.book_id = b.id
      SET l.status = 'approved',
          l.borrow_date = NOW(),
          l.due_date = DATE_ADD(NOW(), INTERVAL b.reading_days DAY)
      WHERE l.id = ?
        AND l.status = 'pending'
      `,
      [loanId],
    );

    if (result.affectedRows === 0) {
      return null;
    }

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
