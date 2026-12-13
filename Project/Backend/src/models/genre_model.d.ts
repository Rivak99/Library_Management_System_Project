import type { genreType } from "../types/book_types.js";
declare class GenreModel {
    static getGenres(): Promise<genreType[]>;
    static addGenre(type: string): Promise<boolean>;
    static updateGenre(id: number, type: string): Promise<boolean>;
    static deleteGenreById(id: number): Promise<boolean>;
}
export default GenreModel;
//# sourceMappingURL=genre_model.d.ts.map