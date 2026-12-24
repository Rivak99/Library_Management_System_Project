import { Router } from "express";
import authMiddleware from "../middlewares/auth_middleware.js";
import AnnouncementController from "../controllers/announcement_controller.js";
const router = Router();
router.get("/announcements", authMiddleware, AnnouncementController.getAllAnnouncements);
router.post("/announcements/by-type", authMiddleware, AnnouncementController.getAnnoucementsByType);
router.post("/AddAnnouncement", authMiddleware, AnnouncementController.addAnnouncement);
router.put("/UpdateAnnouncement", authMiddleware, AnnouncementController.updateAnnouncement);
router.delete("/DeleteAnnouncement", authMiddleware, AnnouncementController.deleteAnnouncementById);
export default router;
//# sourceMappingURL=announcements_routes.js.map