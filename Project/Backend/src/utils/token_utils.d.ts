import jwt from "jsonwebtoken";
import { type UserJwtPayloadType } from "../types/user_types.js";
declare class JWTUtils {
    static signToken(data: UserJwtPayloadType): string;
    static verifyToken(token: string): string | jwt.JwtPayload;
}
export default JWTUtils;
//# sourceMappingURL=token_utils.d.ts.map