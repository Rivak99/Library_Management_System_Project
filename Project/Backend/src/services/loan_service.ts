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
}
export default LoanService;
