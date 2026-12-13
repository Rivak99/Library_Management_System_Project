import mysql from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config();
const pool = mysql.createPool({
    host: process.env.HOST || "localhost",
    user: process.env.DATABASE_USER || "root",
    password: process.env.DATABASE_PASSWORD || "rootpass",
    database: process.env.DATABASE_NAME || "r_library",
    port: Number(process.env.DB_port) || 3308,
    connectionLimit: 10,
    waitForConnections: true,
    queueLimit: 0,
});
export default pool;
//# sourceMappingURL=database.config.js.map