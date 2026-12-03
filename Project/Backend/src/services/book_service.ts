import BookModel from "../models/book_model.js";
import type { genreType, bookType, loansType } from "../types/book_types.js";

class BookService {
  public static async getGenres(): Promise<genreType[] | number> {
    try {
      const result = await BookModel.getGenres();
      if (!result) {
        return 404;
      }
      return result;
    } catch (error) {
      console.error("Error :", error);
      return 500;
    }
  }

  public static async getbooks(): Promise<bookType[] | number> {
    try {
      const result = await BookModel.getBooks();
      if (!result) {
        return 404;
      }
      return result;
    } catch (error) {
      console.error("Error :", error);
      return 500;
    }
  }

  public static async getBorrowedBooksByUserId(
    userId: number,
  ): Promise<loansType[]> {
    if (!userId) {
      throw new Error("Invalid user ID.");
    }

    try {
      return await BookModel.getBorrowedBooksByUserId(userId);
    } catch (err) {
      console.error("Error:", err);
      throw new Error("Unable to retrieve borrowed books.");
    }
  }
}

export default BookService;
