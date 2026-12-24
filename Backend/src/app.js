import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import path from "node:path";
import userRoutes from "./routes/user_routes.js";
import bookRoutes from "./routes/book_routes.js";
import announcementsRoutes from "./routes/announcements_routes.js";
import cookieParser from "cookie-parser";
dotenv.config();
const app = express();
const PORT = process.env.PORT || 4000;
const FRONT_URL = process.env.FRONT_URL || "http://localhost:5173";
app.use(cors({
    origin: FRONT_URL,
    methods: ["POST", "GET", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 200,
    credentials: true,
    maxAge: 600,
}));
app.use(cookieParser());
app.use(express.json());
app.use("/api/auth", userRoutes);
app.use("/api/auth/announcements", announcementsRoutes);
app.use("/api/auth/books", bookRoutes);
app.use("/uploads", express.static(path.resolve("uploads")));
app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT})`);
});
//# sourceMappingURL=app.js.map