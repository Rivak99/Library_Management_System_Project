import pool from "../database/database.config.js";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import type { announcementType } from "../types/announcements_types.js";
class AnnouncementModel {
  public static async getAnnoucementsByType(
    type: string,
  ): Promise<announcementType[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM announcements WHERE type = ? ORDER BY posted_at DESC",
      [type],
    );
    return rows as announcementType[];
  }

  public static async getAllAnnouncements(): Promise<announcementType[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM announcements ORDER BY posted_at DESC",
    );
    return rows as announcementType[];
  }

  public static async AddAnnouncement(
    type: string,
    content: string,
  ): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      "INSERT INTO announcements (type, content) VALUES (?, ?)",
      [type, content],
    );
    return result.affectedRows > 0;
  }

  public static async updateAnnouncement(
    id: number,
    type: string,
    content: string,
  ): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      "UPDATE announcements SET type = ?, content = ? WHERE id = ?",
      [type, content, id],
    );
    console.log("UPDATE affectedRows:", result.affectedRows, "for id:", id);
    return result.affectedRows > 0;
  }
  public static async deleteAnnouncementById(id: number): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>(
      "DELETE FROM announcements WHERE id = ?",
      [id],
    );

    return result.affectedRows > 0;
  }
}

export default AnnouncementModel;
