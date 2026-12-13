import GenreModel from "../models/genre_model.js";
class GenreService {
    static async getGenres() {
        try {
            const result = await GenreModel.getGenres();
            if (!result || result.length === 0) {
                return 404;
            }
            return result;
        }
        catch (error) {
            console.error("Error :", error);
            return 500;
        }
    }
    static async addGenre(type) {
        if (!type) {
            throw new Error("Genre type is required.");
        }
        try {
            const existingGenres = await GenreModel.getGenres();
            const normalized = type.trim().toLowerCase();
            const isDuplicate = existingGenres.some((g) => String(g.type).trim().toLowerCase() === normalized);
            if (isDuplicate) {
                return 409;
            }
            const created = await GenreModel.addGenre(type.trim());
            return created ? 201 : 500;
        }
        catch (error) {
            console.error("Error :", error);
            return 500;
        }
    }
    static async updateGenre(id, type) {
        try {
            if (!id) {
                throw new Error("Invalid genre id.");
            }
            if (!type) {
                throw new Error("Genre type is required.");
            }
            const existingGenres = await GenreModel.getGenres();
            const normalized = type.trim().toLowerCase();
            const isDuplicate = existingGenres.some((g) => Number(g.id) !== Number(id) &&
                String(g.type).trim().toLowerCase() === normalized);
            if (isDuplicate) {
                return 409;
            }
            return await GenreModel.updateGenre(id, type);
        }
        catch (error) {
            if (error instanceof Error &&
                (error.message.includes("Invalid") ||
                    error.message.includes("required"))) {
                throw error;
            }
            console.error("Error :", error);
            return 500;
        }
    }
    static async deleteGenreById(id) {
        try {
            if (!id) {
                throw new Error("Invalid genre id");
            }
            return await GenreModel.deleteGenreById(id);
        }
        catch (error) {
            if (error instanceof Error && error.message.includes("Invalid")) {
                throw error;
            }
            console.error("Error :", error);
            return 500;
        }
    }
}
export default GenreService;
//# sourceMappingURL=genre_service.js.map