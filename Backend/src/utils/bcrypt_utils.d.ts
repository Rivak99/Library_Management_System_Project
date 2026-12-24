declare class BcryptUtils {
    static hashPassword(password: string): Promise<string>;
    static comparePasswords(user_password: string, database_password: string): Promise<boolean>;
}
export default BcryptUtils;
//# sourceMappingURL=bcrypt_utils.d.ts.map