import LoanService from "../services/loan_service.js";
class LoanController {
    static async getLoans(req, res) {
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
    static async getMyBorrowedBooks(req, res) {
        try {
            const userId = Number(req.user?.id);
            if (!userId) {
                res.status(401).json({ message: "Unauthorized" });
                return;
            }
            const books = await LoanService.getBorrowedBooksByUserId(userId);
            res.status(200).json(books);
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ message: "Server error" });
        }
    }
    static async getPendingBookIds(req, res) {
        try {
            const userId = Number(req.user?.id);
            if (!userId) {
                res.status(401).json({ message: "Unauthorized" });
                return;
            }
            const result = await LoanService.getPendingBookIds(userId);
            if (result === 400) {
                res.status(400).json({ message: "Invalid user ID" });
                return;
            }
            res.status(200).json({ bookIds: result });
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ message: "Server error" });
        }
    }
    // request and cancel
    static async requestBook(req, res) {
        try {
            const userId = Number(req.user?.id);
            if (!userId) {
                res.status(401).json({ message: "Unauthorized" });
                return;
            }
            const bookId = Number(req.body?.bookId);
            const result = await LoanService.requestBook(userId, bookId);
            if (result === 400) {
                res.status(400).json({ message: "Invalid book ID" });
                return;
            }
            if (result === 404) {
                res
                    .status(404)
                    .json({ message: "Book not found or no copies available" });
                return;
            }
            if (result === 409) {
                res.status(409).json({
                    message: "You already have a copie or a pending request of this book",
                });
                return;
            }
            res.status(201).json({
                message: "Book request saved and copies updated",
                userId,
                book: result,
            });
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ message: "Server error" });
        }
    }
    static async cancelBook(req, res) {
        try {
            const userId = Number(req.user?.id);
            if (!userId) {
                res.status(401).json({ message: "Unauthorized" });
                return;
            }
            const bookId = Number(req.body?.bookId);
            const result = await LoanService.cancelBook(userId, bookId);
            if (result === 400) {
                res.status(400).json({ message: "Invalid book ID" });
                return;
            }
            if (result === 404) {
                res.status(404).json({ message: "Pending book request not found" });
                return;
            }
            res.status(200).json({
                message: "Book request cancelled and copies restored",
                userId,
                book: result,
            });
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ message: "Server error" });
        }
    }
    // approve and cancel
    static async approveLoan(req, res) {
        try {
            const userId = Number(req.user?.id);
            if (!userId) {
                res.status(401).json({ message: "Unauthorized" });
                return;
            }
            const loanId = Number(req.body?.loanId);
            const result = await LoanService.approveLoan(loanId);
            if (result === 400) {
                res.status(400).json({ message: "Invalid loan ID" });
                return;
            }
            if (result === 404) {
                res.status(404).json({ message: "Pending loan not found" });
                return;
            }
            res.status(200).json({
                message: "Loan approved",
                loan: result,
            });
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ message: "Server error" });
        }
    }
    static async cancelApproval(req, res) {
        try {
            const userId = Number(req.user?.id);
            if (!userId) {
                res.status(401).json({ message: "Unauthorized" });
                return;
            }
            const loanId = Number(req.body?.loanId);
            const result = await LoanService.cancelApproval(loanId);
            if (result === 400) {
                res.status(400).json({ message: "Invalid loan ID" });
                return;
            }
            if (result === 404) {
                res.status(404).json({ message: "Approved loan not found" });
                return;
            }
            res.status(200).json({
                message: "Approval cancelled, loan set to pending",
                loan: result,
            });
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ message: "Server error" });
        }
    }
    // return loan
    static returnLoan(req, res) {
        const userId = Number(req.user?.id);
        if (!userId) {
            res.status(401).json({ message: "Unauthorized" });
            return Promise.resolve();
        }
        const loanId = Number(req.body?.loanId);
        return LoanService.returnLoan(loanId)
            .then((result) => {
            if (result === 400) {
                res.status(400).json({ message: "Invalid loan ID" });
                return;
            }
            if (result === 404) {
                res.status(404).json({ message: "Loan not found or not returnable" });
                return;
            }
            res.status(200).json({
                message: "Book returned successfully",
                loan: result,
            });
        })
            .catch((error) => {
            console.error(error);
            res.status(500).json({ message: "Server error" });
        });
    }
}
export default LoanController;
//# sourceMappingURL=loan_controller.js.map