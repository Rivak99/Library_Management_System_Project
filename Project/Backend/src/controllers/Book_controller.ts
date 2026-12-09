import type { Request, Response } from "express";
import BookService from "../services/book_service.js";

class BookController {
  public static async getBooks(req: Request, res: Response): Promise<void> {
    const result = await BookService.getbooks();
    if (result == 404) {
      res.status(404).json({ message: "No books found" });
      return;
    }
    if (result == 500) {
      res.status(500).json({ message: "Server error" });
      return;
    }

    res.status(200).json(result);
  }

  public static async createBook(req: Request, res: Response): Promise<void> {
    try {
      const {
        title,
        author,
        isbn,
        genre,
        cover,
        total_copies,
        available_copies,
        reading_days,
      } = req.body;

      const id = await BookService.addBook(
        title,
        author,
        isbn,
        genre,
        cover,
        total_copies,
        available_copies,
        reading_days,
        req.file?.filename,
      );

      res.status(201).json({
        message: "Book added successfully",
        id,
      });
    } catch (err: any) {
      res.status(400).json({
        message: err?.message || "Failed to add book",
      });
    }
  }

  public static async editBook(req: Request, res: Response): Promise<void> {
    try {
      const book = await BookService.editBook(req.body, req.file?.filename);
      res.status(200).json({
        message: "Book updated successfully",
        book,
      });
    } catch (err: any) {
      res.status(400).json({
        message: err?.message || "Failed to update book",
      });
    }
  }

  public static async deleteBook(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.body;
      await BookService.deleteBook(id);

      res.status(200).json({
        message: "Book deleted successfully",
      });
    } catch (err: any) {
      res.status(400).json({
        message: err?.message || "Failed to delete book",
      });
    }
  }
  //Request a book
}

export default BookController;
