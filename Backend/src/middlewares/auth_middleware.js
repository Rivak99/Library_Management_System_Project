import JwtUtils from "../utils/token_utils.js";
const authMiddleware = (req, res, next) => {
    const token = req.cookies?.token;
    if (!token) {
        res.status(401).json({
            message: "Unauthorized",
        });
        return;
    }
    try {
        const decoded = JwtUtils.verifyToken(token);
        if (!decoded || typeof decoded === "string" || !decoded.id) {
            res.status(401).json({
                message: "Unauthorized",
            });
            return;
        }
        const userId = Number(decoded.id);
        if (!userId || Number.isNaN(userId) || userId <= 0) {
            res.status(401).json({
                message: "Unauthorized",
            });
            return;
        }
        req.user = { id: userId };
        next();
    }
    catch {
        res.status(401).json({
            message: "Invalid or expired token",
        });
    }
};
export default authMiddleware;
//# sourceMappingURL=auth_middleware.js.map