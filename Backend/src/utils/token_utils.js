import jwt from "jsonwebtoken";
import {} from "../types/user_types.js";
const SECRET_KEY = process.env.SECRET_KEY || "secret-key";
class JWTUtils {
    static signToken(data) {
        return jwt.sign(data, SECRET_KEY, {
            expiresIn: "1d",
        });
    }
    static verifyToken(token) {
        return jwt.verify(token, SECRET_KEY);
    }
}
export default JWTUtils;
//# sourceMappingURL=token_utils.js.map