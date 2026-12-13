import type { Request, Response } from "express";
declare class BookController {
    static getBooks(req: Request, res: Response): Promise<void>;
    static createBook(req: Request, res: Response): Promise<void>;
    static editBook(req: Request, res: Response): Promise<void>;
    static deleteBook(req: Request, res: Response): Promise<void>;
}
export default BookController;
//# sourceMappingURL=Book_controller.d.ts.map