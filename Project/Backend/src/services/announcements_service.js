import AnnouncementModel from "../models/announcements_model.js";
class AnnouncementService {
    static async getAnnoucementsByType(type) {
        try {
            const announcements = await AnnouncementModel.getAnnoucementsByType(type);
            if (!announcements) {
                return 404;
            }
            return announcements;
        }
        catch (error) {
            console.error("Error ", error);
            return 500;
        }
    }
    static async getAllAnnouncements() {
        try {
            const announcements = await AnnouncementModel.getAllAnnouncements();
            if (!announcements) {
                return 404;
            }
            return announcements;
        }
        catch (error) {
            console.error("Error : ", error);
            return 500;
        }
    }
    static async addAnnouncement(type, content) {
        if (!type) {
            throw new Error("Announcement type is required.");
        }
        if (!content) {
            throw new Error("Announcement content is required.");
        }
        const created = await AnnouncementModel.AddAnnouncement(type, content);
        return created ? 201 : 500;
    }
    static async updateAnnouncement(id, type, content) {
        try {
            if (!Number.isInteger(id) || id <= 0) {
                throw new Error("Invalid announcement id.");
            }
            if (!type) {
                throw new Error("Announcement type is required.");
            }
            if (!content) {
                throw new Error("Announcement content is required.");
            }
            return await AnnouncementModel.updateAnnouncement(id, type.trim(), content.trim());
        }
        catch (error) {
            if (error instanceof Error &&
                (error.message.includes("Invalid") ||
                    error.message.includes("required"))) {
                throw error;
            }
            console.error("Error in AnnouncementService.updateAnnouncement:", error);
            return 500;
        }
    }
    static async deleteAnnouncementById(id) {
        try {
            if (!id) {
                throw new Error("Invalid announcement id");
            }
            return await AnnouncementModel.deleteAnnouncementById(id);
        }
        catch (error) {
            if (error instanceof Error && error.message.includes("Invalid")) {
                throw error;
            }
            console.error("Error in AnnouncementService.deleteAnnouncementById:", error);
            return 500;
        }
    }
}
export default AnnouncementService;
//# sourceMappingURL=announcements_service.js.map