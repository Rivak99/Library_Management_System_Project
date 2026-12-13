import type { Request, Response } from "express";
declare class LoanController {
    static getLoans(req: Request, res: Response): Promise<void>;
    static getMyBorrowedBooks(req: Request, res: Response): Promise<void>;
    static getPendingBookIds(req: Request, res: Response): Promise<void>;
    static requestBook(req: Request, res: Response): Promise<void>;
    static cancelBook(req: Request, res: Response): Promise<void>;
    static approveLoan(req: Request, res: Response): Promise<void>;
    static cancelApproval(req: Request, res: Response): Promise<void>;
    static returnLoan(req: Request, res: Response): Promise<void>;
}
export default LoanController;
//# sourceMappingURL=loan_controller.d.ts.map