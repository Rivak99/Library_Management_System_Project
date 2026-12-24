import type { genreType } from "../types/book_types.js";
declare class GenreService {
    static getGenres(): Promise<genreType[] | number>;
    static addGenre(type: string): Promise<number>;
    static updateGenre(id: number, type: string): Promise<boolean | 409 | 500>;
    static deleteGenreById(id: number): Promise<boolean | 500>;
}
export default GenreService;
//# sourceMappingURL=genre_service.d.ts.map