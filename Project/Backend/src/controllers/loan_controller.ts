import type { Request, Response } from "express";
import LoanService from "../services/loan_service.js";
class LoanController {
  public static async getLoans(req: Request, res: Response): Promise<void> {
    const result = await LoanService.getloans();
    if (result == 404) {
      res.status(404).json({ message: "No loans found" });
      return;
    }
    if (result == 500) {
      res.status(500).json({ message: "Server error" });
      return;
    }

    res.status(201).json(result);
  }
}
export default LoanController;
