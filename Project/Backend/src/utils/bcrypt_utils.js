import bcrypt from "bcrypt";
const SALT_ROUNDS = Number(process.env.SALT_ROUNDS) || 10;
class BcryptUtils {
    // Hash password
    static async hashPassword(password) {
        const hashed_password = await bcrypt.hash(password, SALT_ROUNDS);
        return hashed_password;
    }
    // Compare old password and new password
    static async comparePasswords(user_password, database_password) {
        const is_match = await bcrypt.compare(user_password, database_password);
        return is_match;
    }
}
export default BcryptUtils;
//# sourceMappingURL=bcrypt_utils.js.map