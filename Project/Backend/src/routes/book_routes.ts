import { Router } from "express";

import authMiddleware from "../middlewares/Auth_middleware.js";

import BookController from "../controllers/Book_controller.js";
import GenreController from "../controllers/Genre_controller.js";
import LoanController from "../controllers/loan_controller.js";

const router = Router();

router.get("/Books", authMiddleware, BookController.getBooks);
router.get("/Genres", authMiddleware, GenreController.getGenres);
router.get("/BorrowedBooks", authMiddleware, BookController.getMyBorrowedBooks);
router.post("/AddGenre", authMiddleware, GenreController.addGenre);
router.put("/UpdateGenre", authMiddleware, GenreController.updateGenre);
router.delete("/DeleteGenre", authMiddleware, GenreController.deleteGenre);
router.get("/BooksRequests", authMiddleware, LoanController.getLoans);
export default router;
