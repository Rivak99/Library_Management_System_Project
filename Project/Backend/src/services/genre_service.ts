import GenreModel from "../models/genre_model.js";
import type { genreType } from "../types/book_types.js";

class GenreService {
  public static async getGenres(): Promise<genreType[] | number> {
    try {
      const result = await GenreModel.getGenres();
      if (!result || result.length === 0) {
        return 404;
      }
      return result;
    } catch (error) {
      console.error("Error :", error);
      return 500;
    }
  }

  public static async addGenre(type: string): Promise<number> {
    if (!type) {
      throw new Error("Genre type is required.");
    }

    try {
      const existingGenres = await GenreModel.getGenres();
      const normalized = type.trim().toLowerCase();
      const isDuplicate = existingGenres.some(
        (g) => String(g.type).trim().toLowerCase() === normalized,
      );

      if (isDuplicate) {
        return 409;
      }

      const created = await GenreModel.addGenre(type.trim());
      return created ? 201 : 500;
    } catch (error) {
      console.error("Error :", error);
      return 500;
    }
  }

  public static async updateGenre(
    id: number,
    type: string,
  ): Promise<boolean | 409 | 500> {
    try {
      if (!id) {
        throw new Error("Invalid genre id.");
      }

      if (!type) {
        throw new Error("Genre type is required.");
      }

      const existingGenres = await GenreModel.getGenres();
      const normalized = type.trim().toLowerCase();
      const isDuplicate = existingGenres.some(
        (g) =>
          Number(g.id) !== Number(id) &&
          String(g.type).trim().toLowerCase() === normalized,
      );

      if (isDuplicate) {
        return 409;
      }

      return await GenreModel.updateGenre(id, type.trim());
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message.includes("Invalid") ||
          error.message.includes("required"))
      ) {
        throw error;
      }
      console.error("Error :", error);
      return 500;
    }
  }

  public static async deleteGenreById(id: number): Promise<boolean | 500> {
    try {
      if (!id) {
        throw new Error("Invalid genre id");
      }

      return await GenreModel.deleteGenreById(id);
    } catch (error) {
      if (error instanceof Error && error.message.includes("Invalid")) {
        throw error;
      }
      console.error("Error :", error);
      return 500;
    }
  }
}

export default GenreService;
