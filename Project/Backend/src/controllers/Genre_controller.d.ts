import type { Request, Response } from "express";
declare class GenreController {
    static getGenres(req: Request, res: Response): Promise<void>;
    static addGenre(req: Request, res: Response): Promise<void>;
    static updateGenre(req: Request, res: Response): Promise<void>;
    static deleteGenre(req: Request, res: Response): Promise<void>;
}
export default GenreController;
//# sourceMappingURL=Genre_controller.d.ts.map