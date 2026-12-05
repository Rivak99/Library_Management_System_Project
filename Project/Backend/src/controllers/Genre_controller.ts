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

    res.status(201).json(result);
  }
}
export default GenreController;
