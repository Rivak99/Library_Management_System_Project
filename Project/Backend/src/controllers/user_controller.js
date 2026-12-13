import {} from "express";
import UserService from "../services/user_service.js";
import UserModel from "../models/user_model.js";
class UserController {
    static createAccount = async (req, res) => {
        try {
            const { username, email, password } = req.body;
            const result = await UserService.createAccount(username, email, password);
            if (result == 403 || result == 409) {
                res.status(409).json({
                    field: "username",
                    message: "username is taken",
                });
                return;
            }
            if (result == 400) {
                res.status(400).json({
                    message: "Invalid account details",
                });
                return;
            }
            if (result >= 200 && result < 300) {
                res.status(result).json({
                    message: "Account created successfully",
                });
                return;
            }
            res.status(result).json({
                message: "Failed to create account",
            });
        }
        catch (err) {
            if (err?.code == "ER_DUP_ENTRY") {
                const details = `${err?.sqlMessage || ""} ${err?.message || ""}.toLowerCase()`;
                if (details.includes("email")) {
                    res.status(409).json({
                        field: "email",
                        message: "email is taken",
                    });
                    return;
                }
                res.status(409).json({
                    field: "username",
                    message: "username is taken",
                });
                return;
            }
            console.error("Error in createAccount:", err);
            res.status(500).json({
                message: "Internal server error",
            });
        }
    };
    static login = async (req, res) => {
        try {
            const { username, password } = req.body;
            const result = await UserService.login(username, password);
            if (result == 401) {
                res.status(401).json({
                    message: "Wrong username or password",
                });
                return;
            }
            const user = await UserModel.getUserByUsername(username);
            res.cookie("token", result, {
                httpOnly: true,
                sameSite: "lax",
                maxAge: 24 * 60 * 60 * 1000,
                secure: process.env.NODE_ENV === "production",
            });
            res.status(200).json({
                message: "Login successful",
                role: user?.role,
                username: user?.username,
                status: user?.account_status,
            });
        }
        catch (err) {
            console.error("Error in login:", err);
            res.status(500).json({
                message: "Internal server error",
            });
        }
    };
    static logout = async (req, res) => {
        res.clearCookie("token", {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
        });
        res.status(200).json({
            message: "Logged out successfully",
        });
    };
    static updateProfile = async (req, res) => {
        try {
            const { username, email, password, id } = req.body;
            const userId = Number(req.user?.id ?? id);
            if (!userId) {
                res.status(400).json({
                    message: "Valid user id is required",
                });
                return;
            }
            const result = await UserService.updateProfile(username, email, password, userId);
            if (result == 500) {
                res.status(500).json({
                    message: "Couldn't update user profile",
                });
                return;
            }
            if (result == 403) {
                res.status(403).json({
                    message: "Username or email taken",
                });
                return;
            }
            if (result == 404) {
                res.status(404).json({
                    message: "User not found",
                });
                return;
            }
            res.status(200).json({
                message: "Profile updated",
                username: username,
                email: email,
            });
        }
        catch (error) {
            console.error("Error in updateProfile:", error);
            res.status(500).json({
                message: "Couldn't update user profile",
            });
        }
    };
    static getUserProfile = async (req, res) => {
        try {
            const userId = req.user?.id;
            const id = Number(userId);
            if (!id) {
                res.status(401).json({
                    message: "Unauthorized",
                });
                return;
            }
            const result = await UserService.getUserProfile(id);
            if (result == 404) {
                res.status(404).json({
                    message: "User not found",
                });
                return;
            }
            if (result == 500) {
                res.status(500).json({
                    message: "Internal server error",
                });
                return;
            }
            res.status(200).json({
                id: result.id,
                username: result.username,
                email: result.email,
                role: result.role,
            });
        }
        catch (err) {
            console.error("Error in getUserProfile:", err);
            res.status(500).json({
                message: "Internal server error",
            });
        }
    };
    static getUserById = async (req, res) => {
        try {
            const Id = req.params.id ?? req.user?.id;
            const id = Number(Id);
            if (!Id || Number.isNaN(id) || id <= 0) {
                res.status(400).json({
                    message: "Valid user id is required",
                });
                return;
            }
            const result = await UserService.getUserById(id);
            if (result == 404) {
                res.status(404).json({
                    message: "User not found",
                });
                return;
            }
            if (result == 500) {
                res.status(500).json({
                    message: "Internal server error",
                });
                return;
            }
            res.status(200).json({
                id: result.id,
                username: result.username,
                email: result.email,
                role: result.role,
                status: result.account_status,
            });
        }
        catch (err) {
            console.error("Error in getUserById:", err);
            res.status(500).json({
                message: "Internal server error",
            });
        }
    };
    static async getAllUsers(req, res) {
        const result = await UserService.getAllUsers();
        if (result == 404) {
            res.status(404).json({ message: "No users found" });
            return;
        }
        if (result == 500) {
            res.status(500).json({ message: "Server error" });
            return;
        }
        res.status(201).json(result);
    }
    static AddUser = async (req, res) => {
        try {
            const { username, email, password } = req.body;
            const { role, account_status } = req.body;
            const result = await UserService.addUser(username, email, password, role, account_status);
            if (result == 400) {
                res.status(400).json({
                    message: "Invalid account details",
                });
                return;
            }
            if (result >= 200 && result < 300) {
                res.status(result).json({
                    message: "Account created successfully",
                });
                return;
            }
            res.status(404).json({
                message: "Failed to create account",
            });
        }
        catch (err) {
            if (err?.code == "ER_DUP_ENTRY") {
                const details = `${err?.sqlMessage || ""} ${err?.message || ""}`.toLowerCase();
                if (details.includes("email")) {
                    res.status(409).json({
                        field: "email",
                        message: "email is taken",
                    });
                    return;
                }
                res.status(409).json({
                    field: "username",
                    message: "username is taken",
                });
                return;
            }
            console.error("Error in createAccount:", err);
            res.status(500).json({
                message: "Internal server error",
            });
        }
    };
    static updateUser = async (req, res) => {
        try {
            const { username, email, password, id } = req.body;
            const { role, account_status } = req.body;
            const userId = Number(id ?? req.user?.id);
            if (!userId || Number.isNaN(userId) || userId <= 0) {
                res.status(400).json({
                    message: "Valid user id is required",
                });
                return;
            }
            const result = await UserService.updateUser(userId, username, email, password, role, account_status);
            if (result == 500) {
                res.status(500).json({
                    message: "Couldn't update user profile",
                });
                return;
            }
            if (result == 403) {
                res.status(403).json({
                    message: "Username or email taken",
                });
                return;
            }
            if (result == 404) {
                res.status(404).json({
                    message: "User not found",
                });
                return;
            }
            res.status(200).json({
                message: "Profile updated",
                username: username,
                email: email,
            });
        }
        catch (error) {
            console.error("Error", error);
            res.status(500).json({
                message: "Couldn't update user profile",
            });
        }
    };
    static async deleteUserById(req, res) {
        let result;
        try {
            const id = Number(req.body?.id);
            result = await UserService.deleteUserById(id);
            if (result == 500) {
                res.status(500).json({ message: "Internal Server Error" });
                return;
            }
            if (!result) {
                res.status(404).json({ message: "user not found." });
                return;
            }
            res.status(200).json({ message: "user deleted successfully." });
        }
        catch (error) {
            const msg = error?.message ?? "";
            if (msg.includes("Invalid")) {
                res.status(400).json({ message: msg });
                return;
            }
            console.log(error);
            res.status(500).json({
                message: "Internal Server Error",
            });
        }
    }
}
export default UserController;
//# sourceMappingURL=user_controller.js.map