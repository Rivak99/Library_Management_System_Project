import pool from "../database/database.config.js";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import type { genreType, bookType, loansType } from "../types/book_types.js";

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
    const [result] = await pool.query<ResultSetHeader>(
      "UPDATE genre SET type = ? WHERE id = ?",
      [type, id],
    );
    console.log("UPDATE affectedRows:", result.affectedRows, "for id:", id);
    return result.affectedRows > 0;
  }
  public static async deleteGenreById(id: number): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>(
      "DELETE FROM genre WHERE id = ?",
      [id],
    );

    return result.affectedRows > 0;
  }
}
export default GenreModel;
