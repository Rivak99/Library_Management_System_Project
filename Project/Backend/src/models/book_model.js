import pool from "../database/database.config.js";
class BookModel {
    static async getBooks() {
        const [rows] = await pool.query("SELECT * FROM books");
        return rows;
    }
    static async addBook(title, author, isbn, genre, cover, totalCopies, availableCopies, readingDays) {
        const [result] = await pool.query(`
      INSERT INTO books
        (title, author, isbn, genre, cover, total_copies, available_copies, reading_days)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [
            title,
            author,
            isbn,
            genre,
            cover,
            totalCopies,
            availableCopies,
            readingDays,
        ]);
        return result.insertId;
    }
    static async updateBook(id, title, author, isbn, genre, cover, totalCopies, availableCopies, readingDays) {
        const [result] = await pool.query(`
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
      `, [
            title,
            author,
            isbn,
            genre,
            cover,
            totalCopies,
            availableCopies,
            readingDays,
            id,
        ]);
        return result.affectedRows > 0;
    }
    static async deleteBook(id) {
        const [result] = await pool.query("DELETE FROM books WHERE id = ?", [id]);
        return result.affectedRows > 0;
    }
}
export default BookModel;
//# sourceMappingURL=book_model.js.map