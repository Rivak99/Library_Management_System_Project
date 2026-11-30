import AnnouncementModel from "../models/announcements_model.js";
import type { announcementType } from "../types/announcements_types.js";

class AnnouncementService {
  public static async getAnnoucementsByType(
    type: string,
  ): Promise<announcementType[] | number> {
    try {
      const announcements = await AnnouncementModel.getAnnoucementsByType(type);
      if (!announcements || announcements.length === 0) {
        return 404;
      }
      return announcements;
    } catch (error) {
      console.error(
        "Error in AnnouncementService.getAnnoucementsByType:",
        error,
      );
      return 500;
    }
  }

  public static async getAllAnnouncements(): Promise<
    announcementType[] | 404 | 500
  > {
    try {
      const announcements = await AnnouncementModel.getAllAnnouncements();
      if (!announcements || announcements.length === 0) {
        return 404;
      }
      return announcements;
    } catch (error) {
      console.error("Error : ", error);
      return 500;
    }
  }
  public static async addAnnouncement(
    type: string,
    content: string,
  ): Promise<number> {
    if (!type || !type.trim()) {
      throw new Error("Announcement type is required.");
    }

    if (!content || !content.trim()) {
      throw new Error("Announcement content is required.");
    }

    const created = await AnnouncementModel.AddAnnouncement(
      type.trim(),
      content.trim(),
    );
    return created ? 201 : 500;
  }

  public static async updateAnnouncement(
    id: number,
    type: string,
    content: string,
  ): Promise<boolean | 500> {
    try {
      if (!Number.isInteger(id) || id <= 0) {
        throw new Error("Invalid announcement id.");
      }

      if (!type || !type.trim()) {
        throw new Error("Announcement type is required.");
      }

      if (!content || !content.trim()) {
        throw new Error("Announcement content is required.");
      }

      return await AnnouncementModel.updateAnnouncement(
        id,
        type.trim(),
        content.trim(),
      );
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message.includes("Invalid") ||
          error.message.includes("required"))
      ) {
        throw error;
      }
      console.error("Error in AnnouncementService.updateAnnouncement:", error);
      return 500;
    }
  }

  public static async deleteAnnouncementById(
    id: number,
  ): Promise<boolean | 500> {
    try {
      if (!id) {
        throw new Error("Invalid announcement id");
      }

      return await AnnouncementModel.deleteAnnouncementById(id);
    } catch (error) {
      if (error instanceof Error && error.message.includes("Invalid")) {
        throw error;
      }
      console.error(
        "Error in AnnouncementService.deleteAnnouncementById:",
        error,
      );
      return 500;
    }
  }
}

export default AnnouncementService;
