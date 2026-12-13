import GenreService from "../services/genre_service.js";
class GenreController {
    static async getGenres(req, res) {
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
    static async addGenre(req, res) {
        try {
            const type = req.body?.type;
            if (!type) {
                res.status(400).json({ message: "Genre type is required" });
                return;
            }
            const result = await GenreService.addGenre(type);
            if (result === 201) {
                res.status(201).json({ message: "Genre created" });
                return;
            }
            if (result === 409) {
                res.status(409).json({ message: "This type already exists" });
                return;
            }
            res.status(500).json({ message: "Server error" });
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ message: "Server error" });
        }
    }
    static async updateGenre(req, res) {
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
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ message: "Server error" });
        }
    }
    static async deleteGenre(req, res) {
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
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ message: "Server error" });
        }
    }
}
export default GenreController;
//# sourceMappingURL=Genre_controller.js.map