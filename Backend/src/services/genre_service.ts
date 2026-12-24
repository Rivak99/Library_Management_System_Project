import { types } from "util";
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
      const created = await GenreModel.addGenre(type);
      return created ? 201 : 500;
    } catch (error: any) {
      if (error?.code === "ER_DUP_ENTRY") {
        throw new Error("Genre already exists.");
      }
      throw error;
    }
  }

  public static async updateGenre(
    id: number,
    type: string,
  ): Promise<boolean | number> {
    if (!id) {
      throw new Error("Invalid genre id.");
    }

    if (!type) {
      throw new Error("Genre type is required.");
    }

    try {
      return await GenreModel.updateGenre(id, type);
    } catch (error: any) {
      if (error?.code === "ER_DUP_ENTRY") {
        throw new Error("Genre already exists.");
      }
      console.error("Error in updateGenre:", error);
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
