import BookModel from "../models/book_model.js";
import type { bookType } from "../types/book_types.js";

class BookService {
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

  public static async addBook(
    title: string,
    author: string,
    isbn: string,
    genre: string,
    cover: string,
    totalCopies: number,
    availableCopies: number,
    readingDays: number,
    filename?: string,
  ): Promise<number> {
    if (!title || !author || !totalCopies || !readingDays) {
      throw new Error("parameters are required.");
    }

    const coverPath = filename
      ? `/uploads/booksCover/${filename}`
      : cover || "";

    try {
      const id = await BookModel.addBook(
        title,
        author,
        isbn,
        genre,
        coverPath,
        totalCopies,
        availableCopies,
        readingDays,
      );
      return id;
    } catch (err: any) {
      if (err?.code === "ER_DUP_ENTRY") {
        throw new Error("Book already exists.");
      }
      throw err;
    }
  }

  public static async editBook(data: any, filename?: string): Promise<any> {
    const id = Number(data.id);
    if (!id) {
      throw new Error("Book id is required");
    }

    if (
      !data.title ||
      !data.author ||
      !data.total_copies ||
      !data.reading_days
    ) {
      throw new Error("parameters are required.");
    }

    const cover = filename
      ? `/uploads/booksCover/${filename}`
      : String(data.cover ?? "");

    try {
      const updated = await BookModel.updateBook(
        id,
        data.title,
        data.author,
        data.isbn,
        data.genre,
        cover,
        data.total_copies,
        data.available_copies,
        data.reading_days,
      );

      if (!updated) {
        throw new Error("Book not found");
      }

      return {
        id,
        title: data.title,
        author: data.author,
        isbn: data.isbn,
        genre: data.genre,
        cover,
        total_copies: data.total_copies,
        available_copies: data.available_copies,
        reading_days: data.reading_days,
      };
    } catch (err: any) {
      if (err?.code === "ER_DUP_ENTRY") {
        throw new Error("Book already exists.");
      }
      throw err;
    }
  }

  public static async deleteBook(Id: any): Promise<void> {
    const id = Number(Id);
    if (!id) {
      throw new Error("Book id is required");
    }

    const deleted = await BookModel.deleteBook(id);
    if (!deleted) {
      throw new Error("Book not found");
    }
  }
}

export default BookService;
