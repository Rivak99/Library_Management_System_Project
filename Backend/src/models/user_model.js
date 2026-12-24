import pool from "../database/database.config.js";
class UserModel {
    static async getUserByUsername(username) {
        const [rows] = await pool.query("Select * from users where username=? LIMIT 1", [username]);
        return rows[0];
    }
    static async getUserById(id) {
        const [rows] = await pool.query("SELECT id, username, email, role, account_status FROM users WHERE id = ? LIMIT 1", [id]);
        return rows[0];
    }
    static async createAccount(username, email, password) {
        const [result] = await pool.query("Insert into users(username,email,password)VALUES(?,?,?)", [username, email, password]);
        return result.affectedRows > 0;
    }
    static async updateProfile(username, email, hashedPassword, id) {
        const [result] = await pool.query("UPDATE users SET username = ?, email = ?, password = ? WHERE id = ?", [username, email, hashedPassword, id]);
        return result.affectedRows > 0;
    }
    static async getAllusers() {
        const [rows] = await pool.query("SELECT * FROM users ORDER BY created_at DESC");
        return rows;
    }
    static async AddUser(username, email, password, role, account_status) {
        const [result] = await pool.query("INSERT INTO users (username, email, password, role, account_status) VALUES (?, ?, ?, ?, ?)", [username, email, password, role, account_status]);
        return result.affectedRows > 0;
    }
    static async updateUser(id, username, email, password, role, account_status) {
        const [result] = await pool.query("UPDATE users SET username = ?, email = ?, password = ?, role = ?, account_status = ? WHERE id = ?", [username, email, password, role, account_status, id]);
        return result.affectedRows > 0;
    }
    static async deleteUserById(id) {
        const [result] = await pool.execute("DELETE FROM users WHERE id = ?", [id]);
        return result.affectedRows > 0;
    }
}
export default UserModel;
//# sourceMappingURL=user_model.js.map