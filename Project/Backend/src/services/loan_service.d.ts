import type { loansType, bookType } from "../types/book_types.js";
declare class LoanService {
    static getloans(): Promise<loansType[] | number>;
    static getBorrowedBooksByUserId(userId: number): Promise<loansType[]>;
    static getPendingBookIds(userId: number): Promise<number[] | 400>;
    static requestBook(userId: number, bookId: number): Promise<bookType | 400 | 404 | 409>;
    static cancelBook(userId: number, bookId: number): Promise<bookType | 400 | 404>;
    static approveLoan(loanId: number): Promise<loansType | 400 | 404>;
    static cancelApproval(loanId: number): Promise<loansType | 400 | 404>;
    static returnLoan(loanId: number): Promise<loansType | 400 | 404>;
}
export default LoanService;
//# sourceMappingURL=loan_service.d.ts.map