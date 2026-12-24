import pool from "../database/database.config.js";
class AnnouncementModel {
    static async getAnnoucementsByType(type) {
        const [rows] = await pool.query("SELECT * FROM announcements WHERE type = ? ORDER BY posted_at DESC", [type]);
        return rows;
    }
    static async getAllAnnouncements() {
        const [rows] = await pool.query("SELECT * FROM announcements ORDER BY posted_at DESC");
        return rows;
    }
    static async AddAnnouncement(type, content) {
        const [result] = await pool.query("INSERT INTO announcements (type, content) VALUES (?, ?)", [type, content]);
        return result.affectedRows > 0;
    }
    static async updateAnnouncement(id, type, content) {
        const [result] = await pool.query("UPDATE announcements SET type = ?, content = ? WHERE id = ?", [type, content, id]);
        console.log("UPDATE affectedRows:", result.affectedRows, "for id:", id);
        return result.affectedRows > 0;
    }
    static async deleteAnnouncementById(id) {
        const [result] = await pool.execute("DELETE FROM announcements WHERE id = ?", [id]);
        return result.affectedRows > 0;
    }
}
export default AnnouncementModel;
//# sourceMappingURL=announcements_model.js.map