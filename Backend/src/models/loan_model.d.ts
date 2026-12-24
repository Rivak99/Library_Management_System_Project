import type { loansType, bookType } from "../types/book_types.js";
declare class LoanModel {
    static getLoans(): Promise<loansType[]>;
    static getBorrowedBooksByUserId(userId: number): Promise<loansType[]>;
    static getPendingBookIdsByUserId(userId: number): Promise<number[]>;
    static requestBook(userId: number, bookId: number): Promise<bookType | null | "duplicate">;
    static cancelBook(userId: number, bookId: number): Promise<bookType | null>;
    static approveLoan(loanId: number): Promise<loansType | null>;
    static cancelApproval(loanId: number): Promise<loansType | null>;
    static returnLoan(loanId: number): Promise<loansType | null>;
}
export default LoanModel;
//# sourceMappingURL=loan_model.d.ts.map