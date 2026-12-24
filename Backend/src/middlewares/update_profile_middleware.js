import updateProfileValidator from "../zod_validations/validate_update_profile.js";
const updateProfileMiddleware = (req, res, next) => {
    const data = req.body;
    const result = updateProfileValidator.safeParse(data);
    if (!result.success) {
        res.status(400).json({
            message: result.error.issues[0]?.message,
        });
        return;
    }
    next();
};
export default updateProfileMiddleware;
//# sourceMappingURL=update_profile_middleware.js.map