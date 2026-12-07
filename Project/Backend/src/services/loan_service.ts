import LoanModel from "../models/loan_model.js";
import type { loansType } from "../types/book_types.js";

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
}
export default LoanService;
