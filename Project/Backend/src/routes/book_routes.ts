import { Router } from "express";

import authMiddleware from "../middlewares/Auth_middleware.js";
import { uploadBookCover } from "../middlewares/uploadBookCover_middleware.js";
import BookController from "../controllers/Book_controller.js";
import GenreController from "../controllers/Genre_controller.js";
import LoanController from "../controllers/loan_controller.js";

const router = Router();

router.get("/Books", authMiddleware, BookController.getBooks);
router.post(
  "/AddBook",
  authMiddleware,
  uploadBookCover.single("cover"),
  BookController.createBook,
);
router.put(
  "/UpdateBook",
  authMiddleware,
  uploadBookCover.single("cover"),
  BookController.editBook,
);
router.delete("/DeleteBook", authMiddleware, BookController.deleteBook);
router.get("/Genres", authMiddleware, GenreController.getGenres);
router.get("/BorrowedBooks", authMiddleware, LoanController.getMyBorrowedBooks);
router.post("/AddGenre", authMiddleware, GenreController.addGenre);
router.put("/UpdateGenre", authMiddleware, GenreController.updateGenre);
router.delete("/DeleteGenre", authMiddleware, GenreController.deleteGenre);
router.get("/BooksRequests", authMiddleware, LoanController.getLoans);
router.get(
  "/request/pending",
  authMiddleware,
  LoanController.getPendingBookIds,
);
router.post("/request", authMiddleware, LoanController.requestBook);
router.post("/request/cancel", authMiddleware, LoanController.cancelBook);
router.post("/approve", authMiddleware, LoanController.approveLoan);
router.post("/approve/cancel", authMiddleware, LoanController.cancelApproval);
router.post("/returnLoan", authMiddleware, LoanController.returnLoan);

export default router;
