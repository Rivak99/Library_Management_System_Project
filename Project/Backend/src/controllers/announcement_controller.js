import {} from "express";
import AnnouncementService from "../services/announcements_service.js";
import AnnouncementModel from "../models/announcements_model.js";
class AnnouncementController {
    static async getAllAnnouncements(req, res) {
        const result = await AnnouncementService.getAllAnnouncements();
        if (result == 404) {
            res.status(404).json({ message: "No announcements found" });
            return;
        }
        if (result == 500) {
            res.status(500).json({ message: "Server error" });
            return;
        }
        res.status(201).json(result);
    }
    static async getAnnoucementsByType(req, res) {
        const type = String(req.body?.type ?? "");
        if (!type) {
            res.status(400).json({ message: "type is required in request body" });
            return;
        }
        const result = await AnnouncementService.getAnnoucementsByType(type);
        if (result == 404) {
            res.status(404).json({ message: "No announcements found" });
            return;
        }
        if (result == 500) {
            res.status(500).json({ message: "Server error" });
            return;
        }
        res.status(200).json(result);
    }
    static async addAnnouncement(req, res) {
        try {
            const { type, content } = req.body;
            const result = await AnnouncementService.addAnnouncement(type, content);
            if (result == 400) {
                res.status(400).json({
                    message: "Invalid announcement details",
                });
                return;
            }
            if (result >= 200 && result < 300) {
                res.status(result).json({
                    message: "Announcement created successfully",
                });
                return;
            }
            res.status(500).json({
                message: "Failed to create announcement",
            });
        }
        catch (err) {
            const msg = err?.message ?? "";
            if (msg.includes("required") || msg.includes("Invalid")) {
                res.status(400).json({ message: msg });
                return;
            }
            console.error("Error in addAnnouncement:", err);
            res.status(500).json({
                message: "Internal server error",
            });
        }
    }
    static async updateAnnouncement(req, res) {
        try {
            const id = Number(req.body?.id);
            const type = String(req.body?.type ?? "");
            const content = String(req.body?.content ?? "");
            if (!Number.isInteger(id) || id <= 0) {
                res.status(400).json({ message: "Invalid announcement id." });
                return;
            }
            const updated = await AnnouncementService.updateAnnouncement(id, type, content);
            if (updated == 500) {
                res.status(500).json({ message: "Internal Server Error" });
                return;
            }
            if (!updated) {
                res.status(404).json({ message: "Announcement not found." });
                return;
            }
            res.status(201).json({ message: "Announcement updated successfully." });
        }
        catch (error) {
            const msg = error?.message ?? "";
            if (msg.includes("required") || msg.includes("Invalid")) {
                res.status(400).json({ message: msg });
                return;
            }
            console.error("Error in updateAnnouncement:", error);
            res.status(500).json({
                message: "Internal Server Error",
            });
        }
    }
    static async deleteAnnouncementById(req, res) {
        let result;
        try {
            const id = Number(req.body?.id);
            result = await AnnouncementService.deleteAnnouncementById(id);
            if (result == 500) {
                res.status(500).json({ message: "Internal Server Error" });
                return;
            }
            if (!result) {
                res.status(404).json({ message: "Announcement not found." });
                return;
            }
            res.status(201).json({ message: "Announcement deleted successfully." });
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
export default AnnouncementController;
//# sourceMappingURL=announcement_controller.js.map