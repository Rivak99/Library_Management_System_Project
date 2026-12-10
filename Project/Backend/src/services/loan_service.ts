import LoanModel from "../models/loan_model.js";
import type { loansType, bookType } from "../types/book_types.js";

class LoanService {
  public static async getloans(): Promise<loansType[] | number> {
    try {
      const result = await LoanModel.getLoans();
      if (!result) {
        return 404;
      }
      return result;
    } catch (error) {
      console.error("Error :", error);
      return 500;
    }
  }
  public static async getBorrowedBooksByUserId(
    userId: number,
  ): Promise<loansType[]> {
    if (!userId) {
      throw new Error("Invalid user ID.");
    }

    try {
      return await LoanModel.getBorrowedBooksByUserId(userId);
    } catch (err) {
      console.error("Error:", err);
      throw new Error("Unable to retrieve borrowed books.");
    }
  }

  public static async getPendingBookIds(
    userId: number,
  ): Promise<number[] | 400> {
    if (!userId) {
      return 400;
    }

    try {
      return await LoanModel.getPendingBookIdsByUserId(userId);
    } catch (error) {
      console.error("Error:", error);
      throw new Error("Unable to load pending book requests.");
    }
  }
  // request and cancel
  public static async requestBook(
    userId: number,
    bookId: number,
  ): Promise<bookType | 400 | 404 | 409> {
    if (!userId || !bookId) {
      return 400;
    }

    try {
      const result = await LoanModel.requestBook(userId, bookId);
      if (result === "duplicate") {
        return 409;
      }
      if (!result) {
        return 404;
      }

      return result;
    } catch (error) {
      console.error("Error:", error);
      throw new Error("Unable to process book request.");
    }
  }

  public static async cancelBook(
    userId: number,
    bookId: number,
  ): Promise<bookType | 400 | 404> {
    if (!userId || !bookId) {
      return 400;
    }

    try {
      const book = await LoanModel.cancelBook(userId, bookId);
      if (!book) {
        return 404;
      }

      return book;
    } catch (error) {
      console.error("Error:", error);
      throw new Error("Unable to cancel book request.");
    }
  }

  // approve and cancel

  public static async approveLoan(
    loanId: number,
  ): Promise<loansType | 400 | 404> {
    if (!loanId || Number.isNaN(loanId) || loanId <= 0) {
      return 400;
    }

    try {
      const approved = await LoanModel.approveLoan(loanId);
      if (!approved) {
        return 404;
      }

      return approved;
    } catch (error) {
      console.error("Error:", error);
      throw new Error("Unable to approve loan request.");
    }
  }

  public static async cancelApproval(
    loanId: number,
  ): Promise<loansType | 400 | 404> {
    if (!loanId || Number.isNaN(loanId) || loanId <= 0) {
      return 400;
    }

    try {
      const reverted = await LoanModel.cancelApproval(loanId);
      if (!reverted) {
        return 404;
      }

      return reverted;
    } catch (error) {
      console.error("Error:", error);
      throw new Error("Unable to cancel loan approval.");
    }
  }

  //return loan
  public static returnLoan(loanId: number): Promise<loansType | 400 | 404> {
    if (!loanId || Number.isNaN(loanId) || loanId <= 0) {
      return Promise.resolve(400);
    }

    return LoanModel.returnLoan(loanId)
      .then((updatedLoan) => {
        if (!updatedLoan) {
          return 404 as const;
        }

        return updatedLoan;
      })
      .catch((error) => {
        console.error("Error returning loan:", error);
        throw new Error("Unable to return loan.");
      });
  }
}

export default LoanService;
