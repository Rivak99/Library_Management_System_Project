import createAccountValidator, { loginValidator, } from "../zod_validations/validate_login_and_create_account.js";
export const createAccountMiddleware = (req, res, next) => {
    const result = createAccountValidator.safeParse(req.body);
    if (!result.success) {
        res.status(400).json({
            message: result.error.issues[0]?.message || "Invalid input",
        });
        return;
    }
    next();
};
export const loginMiddleware = (req, res, next) => {
    const result = loginValidator.safeParse(req.body);
    if (!result.success) {
        res.status(400).json({
            message: result.error.issues[0]?.message || "Invalid input",
        });
        return;
    }
    next();
};
export default createAccountMiddleware;
//# sourceMappingURL=login_and_create_account_middlewares.js.map