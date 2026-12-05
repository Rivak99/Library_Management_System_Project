import { Router } from "express";

import authMiddleware from "../middlewares/Auth_middleware.js";

import BookController from "../controllers/Book_controller.js";
import GenreController from "../controllers/Genre_controller.js";

const router = Router();

router.get("/Books", authMiddleware, BookController.getBooks);
router.get("/Genres", authMiddleware, GenreController.getGenres);
router.get("/BorrowedBooks", authMiddleware, BookController.getMyBorrowedBooks);
export default router;
