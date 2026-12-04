import { Router } from "express";
import UserController from "../controllers/user_controller.js";
import authMiddleware from "../middlewares/Auth_middleware.js";
import AnnouncementController from "../controllers/announcement_controller.js";
import BookController from "../controllers/Book_controller.js";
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
router.get(
  "/announcements",
  authMiddleware,
  AnnouncementController.getAllAnnouncements,
);
router.post(
  "/announcements/by-type",
  authMiddleware,
  AnnouncementController.getAnnoucementsByType,
);
router.post(
  "/AddAnnouncement",
  authMiddleware,
  AnnouncementController.addAnnouncement,
);
router.put(
  "/UpdateAnnouncement",
  authMiddleware,
  AnnouncementController.updateAnnouncement,
);
router.delete(
  "/DeleteAnnouncement",
  authMiddleware,
  AnnouncementController.deleteAnnouncementById,
);
router.get("/Books", authMiddleware, BookController.getBooks);
router.get("/Genres", authMiddleware, BookController.getGenres);
router.get("/BorrowedBooks", authMiddleware, BookController.getMyBorrowedBooks);
export default router;
