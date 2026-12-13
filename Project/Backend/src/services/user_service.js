import UserModel from "../models/user_model.js";
import BcryptUtils from "../utils/bcrypt_utils.js";
import JWTUtils from "../utils/token_utils.js";
import bcrypt from "bcrypt";
class UserService {
    static async login(username, password) {
        const user = await UserModel.getUserByUsername(username);
        if (!user) {
            return 401;
        }
        const password_result = await BcryptUtils.comparePasswords(password, user.password);
        if (!password_result) {
            return 401;
        }
        return JWTUtils.signToken({
            id: user.id,
        });
    }
    static async getUserById(id) {
        try {
            const user = await UserModel.getUserById(id);
            if (!user) {
                return 404;
            }
            return user;
        }
        catch (error) {
            console.error("Error in UserService.getUserById:", error);
            return 500;
        }
    }
    static async getUserProfile(id) {
        try {
            const user = await UserModel.getUserById(id);
            if (!user) {
                return 404;
            }
            return user;
        }
        catch (error) {
            console.error("Error in UserService.getUserProfile:", error);
            return 500;
        }
    }
    static async createAccount(username, email, password) {
        const user = await UserModel.getUserByUsername(username);
        if (user) {
            return 403;
        }
        const hashed_password = await BcryptUtils.hashPassword(password);
        await UserModel.createAccount(username, email, hashed_password);
        return 201;
    }
    static async updateProfile(username, email, password, id) {
        try {
            const SALT_ROUNDS = Number(process.env.SALT_ROUNDS) || 10;
            const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
            const updated = await UserModel.updateProfile(username, email, hashedPassword, id);
            if (!updated) {
                return 404;
            }
            return 201;
        }
        catch (error) {
            if (error?.code === "ER_DUP_ENTRY") {
                return 403;
            }
            console.error("Error ", error);
            return 500;
        }
    }
    static async getAllUsers() {
        try {
            const users = await UserModel.getAllusers();
            if (!users || users.length == 0) {
                return 404;
            }
            return users;
        }
        catch (error) {
            console.error("Error : ", error);
            return 500;
        }
    }
    static async addUser(username, email, password, role, account_status) {
        const hashed_password = await BcryptUtils.hashPassword(password);
        if (!username) {
            throw new Error("Username is required.");
        }
        if (!password) {
            throw new Error("Password is required.");
        }
        if (!email) {
            throw new Error("Email is required.");
        }
        const created = await UserModel.AddUser(username, email, hashed_password, role, account_status);
        return created ? 201 : 500;
    }
    static async updateUser(id, username, email, password, role, account_status) {
        try {
            const SALT_ROUNDS = Number(process.env.SALT_ROUNDS) || 10;
            const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
            const updated = await UserModel.updateUser(id, username, email, hashedPassword, role, account_status);
            if (!updated) {
                return 404;
            }
            return 200;
        }
        catch (error) {
            if (error?.code === "ER_DUP_ENTRY") {
                return 403;
            }
            console.error("Error", error);
            return 500;
        }
    }
    static async deleteUserById(id) {
        try {
            if (!id) {
                throw new Error("Invalid user id");
            }
            return await UserModel.deleteUserById(id);
        }
        catch (error) {
            if (error instanceof Error && error.message.includes("Invalid")) {
                throw error;
            }
            console.error("Error :", error);
            return 500;
        }
    }
}
export default UserService;
//# sourceMappingURL=user_service.js.map