import pool from "../database/database.config.js";
const UNCATEGORIZED_LABEL = "not categorized";
class GenreModel {
    static async getGenres() {
        const [rows] = await pool.query("SELECT * FROM genre");
        return rows;
    }
    static async addGenre(type) {
        const [result] = await pool.query("INSERT INTO genre (type) VALUES (?)", [type]);
        return result.affectedRows > 0;
    }
    static async updateGenre(id, type) {
        const [existingRows] = await pool.query("SELECT type FROM genre WHERE id = ?", [id]);
        const found = existingRows;
        if (found.length === 0) {
            return false;
        }
        const oldType = found[0].type;
        const [result] = await pool.query("UPDATE genre SET type = ? WHERE id = ?", [type, id]);
        if (result.affectedRows === 0) {
            return false;
        }
        await pool.query("UPDATE books SET genre = ? WHERE genre = ?", [type, oldType]);
        return true;
    }
    static async deleteGenreById(id) {
        const [existingRows] = await pool.query("SELECT type FROM genre WHERE id = ?", [id]);
        const found = existingRows;
        if (found.length === 0) {
            return false;
        }
        const oldType = found[0].type;
        await pool.query("UPDATE books SET genre = ? WHERE genre = ?", [UNCATEGORIZED_LABEL, oldType]);
        const [result] = await pool.execute("DELETE FROM genre WHERE id = ?", [id]);
        return result.affectedRows > 0;
    }
}
export default GenreModel;
//# sourceMappingURL=genre_model.js.map