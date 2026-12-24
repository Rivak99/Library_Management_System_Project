import pool from "../database/database.config.js";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import type { genreType } from "../types/book_types.js";

const UNCATEGORIZED_LABEL = "not categorized";

class GenreModel {
  public static async getGenres(): Promise<genreType[]> {
    const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM genre");
    return rows as genreType[];
  }

  public static async addGenre(type: string): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      "INSERT INTO genre (type) VALUES (?)",
      [type],
    );
    return result.affectedRows > 0;
  }

  public static async updateGenre(id: number, type: string): Promise<boolean> {
    const [existingRows] = await pool.query<RowDataPacket[]>(
      "SELECT type FROM genre WHERE id = ?",
      [id],
    );
    const found = existingRows as { type: string }[];
    if (found.length === 0) {
      return false;
    }

    const oldType = found[0]!.type;

    const [result] = await pool.query<ResultSetHeader>(
      "UPDATE genre SET type = ? WHERE id = ?",
      [type, id],
    );
    if (result.affectedRows === 0) {
      return false;
    }

    await pool.query<ResultSetHeader>(
      "UPDATE books SET genre = ? WHERE genre = ?",
      [type, oldType],
    );

    return true;
  }

  public static async deleteGenreById(id: number): Promise<boolean> {
    const [existingRows] = await pool.query<RowDataPacket[]>(
      "SELECT type FROM genre WHERE id = ?",
      [id],
    );
    const found = existingRows as { type: string }[];
    if (found.length === 0) {
      return false;
    }

    const oldType = found[0]!.type;

    await pool.query<ResultSetHeader>(
      "UPDATE books SET genre = ? WHERE genre = ?",
      [UNCATEGORIZED_LABEL, oldType],
    );

    const [result] = await pool.execute<ResultSetHeader>(
      "DELETE FROM genre WHERE id = ?",
      [id],
    );

    return result.affectedRows > 0;
  }
}

export default GenreModel;
