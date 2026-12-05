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

export default router;
