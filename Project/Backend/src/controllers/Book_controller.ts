import type { Request, Response } from "express";
import BookService from "../services/book_service.js";
class BookController {
  public static async getGenres(req: Request, res: Response): Promise<void> {
    const result = await BookService.getGenres();
    if (result == 404) {
      res.status(404).json({ message: "No genres found" });
      return;
    }
    if (result == 500) {
      res.status(500).json({ message: "Server error" });
      return;
    }

    res.status(201).json(result);
  }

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

    res.status(201).json(result);
  }

  public static async getMyBorrowedBooks(
    req: Request,
    res: Response,
  ): Promise<void> {
    try {
      const userId = Number((req as any).user?.id);

      if (!userId) {
        res.status(401).json({ message: "Unauthorized" });
        return;
      }

      const books = await BookService.getBorrowedBooksByUserId(userId);
      res.status(200).json(books);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  }
}
export default BookController;
