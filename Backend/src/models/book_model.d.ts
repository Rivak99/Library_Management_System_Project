import type { bookType } from "../types/book_types.js";
declare class BookModel {
    static getBooks(): Promise<bookType[]>;
    static addBook(title: string, author: string, isbn: string, genre: string, cover: string, totalCopies: number, availableCopies: number, readingDays: number): Promise<number>;
    static updateBook(id: number, title: string, author: string, isbn: string, genre: string, cover: string, totalCopies: number, availableCopies: number, readingDays: number): Promise<boolean>;
    static deleteBook(id: number): Promise<boolean>;
}
export default BookModel;
//# sourceMappingURL=book_model.d.ts.map