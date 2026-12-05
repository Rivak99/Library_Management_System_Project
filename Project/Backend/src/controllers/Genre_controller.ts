import type { Request, Response } from "express";
import GenreService from "../services/genre_service.js";

class GenreController {
  public static async getGenres(req: Request, res: Response): Promise<void> {
    const result = await GenreService.getGenres();
    if (result == 404) {
      res.status(404).json({ message: "No genres found" });
      return;
    }
    if (result == 500) {
      res.status(500).json({ message: "Server error" });
      return;
    }

    res.status(200).json(result);
  }

  public static async addGenre(req: Request, res: Response): Promise<void> {
    try {
      const type = String(req.body?.type ?? "").trim();
      if (!type) {
        res.status(400).json({ message: "Genre type is required" });
        return;
      }

      const status = await GenreService.addGenre(type);
      if (status === 201) {
        res.status(201).json({ message: "Genre created" });
        return;
      }
      if (status === 409) {
        res.status(409).json({ message: "This type already exists" });
        return;
      }

      res.status(500).json({ message: "Server error" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  }

  public static async updateGenre(req: Request, res: Response): Promise<void> {
    try {
      const id = Number(req.body?.id ?? req.params?.id);
      const type = String(req.body?.type ?? "").trim();

      if (!id) {
        res.status(400).json({ message: "Invalid genre id" });
        return;
      }

      if (!type) {
        res.status(400).json({ message: "Genre type is required" });
        return;
      }

      const updated = await GenreService.updateGenre(id, type);
      if (updated === 500) {
        res.status(500).json({ message: "Server error" });
        return;
      }
      if (updated === 409) {
        res.status(409).json({ message: "This type already exists" });
        return;
      }
      if (!updated) {
        res.status(404).json({ message: "Genre not found" });
        return;
      }

      res.status(200).json({ message: "Genre updated" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  }

  public static async deleteGenre(req: Request, res: Response): Promise<void> {
    try {
      const id = Number(req.body?.id ?? req.params?.id);

      if (!id) {
        res.status(400).json({ message: "Invalid genre id" });
        return;
      }

      const deleted = await GenreService.deleteGenreById(id);
      if (deleted === 500) {
        res.status(500).json({ message: "Server error" });
        return;
      }
      if (!deleted) {
        res.status(404).json({ message: "Genre not found" });
        return;
      }

      res.status(200).json({ message: "Genre deleted" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  }
}

export default GenreController;
