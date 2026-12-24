import type { bookType } from "../types/book_types.js";
declare class BookService {
    static getbooks(): Promise<bookType[] | number>;
    static addBook(title: string, author: string, isbn: string, genre: string, cover: string, totalCopies: number, availableCopies: number, readingDays: number, filename?: string): Promise<number>;
    static editBook(data: any, filename?: string): Promise<any>;
    static deleteBook(Id: any): Promise<void>;
}
export default BookService;
//# sourceMappingURL=book_service.d.ts.map