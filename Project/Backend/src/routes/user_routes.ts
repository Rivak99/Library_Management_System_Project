import { Router } from "express";
import UserController from "../controllers/user_controller.js";
import authMiddleware from "../middlewares/Auth_middleware.js";
import AnnouncementController from "../controllers/announcement_controller.js";
import BookController from "../controllers/Book_controller.js";
import GenreController from "../controllers/Genre_controller.js";
import {
  createAccountMiddleware,
  loginMiddleware,
} from "../middlewares/login_and_create_account_middlewares.js";
import updateProfileMiddleware from "../middlewares/update_profile_middleware.js";

const router = Router();

router.post("/signup", createAccountMiddleware, UserController.createAccount);
router.post("/login", loginMiddleware, UserController.login);
router.post("/logout", UserController.logout);
router.put(
  "/updateProfile",
  authMiddleware,
  updateProfileMiddleware,
  UserController.updateProfile,
);
router.get("/profile", authMiddleware, UserController.getUserProfile);
router.get("/users", authMiddleware, UserController.getAllUsers);
router.post("/users/AddUser", authMiddleware, UserController.AddUser);
router.put(
  "/users/updateUser",
  authMiddleware,
  updateProfileMiddleware,
  UserController.updateUser,
);
router.delete(
  "/users/deleteUser",
  authMiddleware,
  UserController.deleteUserById,
);

export default router;
