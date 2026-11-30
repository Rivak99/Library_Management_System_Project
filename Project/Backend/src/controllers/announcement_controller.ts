import { type Request, type Response } from "express";
import AnnouncementService from "../services/announcements_service.js";
import AnnouncementModel from "../models/announcements_model.js";

class AnnouncementController {
  public static async getAllAnnouncements(
    req: Request,
    res: Response,
  ): Promise<void> {
    const result = await AnnouncementService.getAllAnnouncements();

    if (result === 404) {
      res.status(404).json({ message: "No announcements found" });
      return;
    }

    if (result === 500) {
      res.status(500).json({ message: "Server error" });
      return;
    }

    res.status(200).json(result);
  }

  public static async getAnnoucementsByType(
    req: Request,
    res: Response,
  ): Promise<void> {
    const type = String(req.body?.type ?? "");

    if (!type) {
      res.status(400).json({ message: "type is required in request body" });
      return;
    }

    const result = await AnnouncementService.getAnnoucementsByType(type);

    if (result === 404) {
      res.status(404).json({ message: "No announcements found" });
      return;
    }

    if (result === 500) {
      res.status(500).json({ message: "Server error" });
      return;
    }

    res.status(200).json(result);
  }

  public static async addAnnouncement(
    req: Request,
    res: Response,
  ): Promise<void> {
    try {
      const { type, content } = req.body;
      const result = await AnnouncementService.addAnnouncement(type, content);

      if (result === 400) {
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
    } catch (err: any) {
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

  public static async updateAnnouncement(
    req: Request,
    res: Response,
  ): Promise<void> {
    try {
      const id = Number(req.body?.id);
      const type = String(req.body?.type ?? "");
      const content = String(req.body?.content ?? "");

      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ message: "Invalid announcement id." });
        return;
      }

      const updated = await AnnouncementService.updateAnnouncement(
        id,
        type,
        content,
      );

      if (updated === 500) {
        res.status(500).json({ message: "Internal Server Error" });
        return;
      }

      if (!updated) {
        res.status(404).json({ message: "Announcement not found." });
        return;
      }

      res.status(200).json({ message: "Announcement updated successfully." });
    } catch (error: any) {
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
  public static async deleteAnnouncementById(
    req: Request,
    res: Response,
  ): Promise<void> {
    let result: boolean | 500 | undefined;
    try {
      const id = Number(req.body?.id);
      console.log(id);
      result = await AnnouncementService.deleteAnnouncementById(id);

      if (result === 500) {
        res.status(500).json({ message: "Internal Server Error" });
        return;
      }

      if (!result) {
        res.status(404).json({ message: "Announcement not found." });
        return;
      }

      res.status(200).json({ message: "Announcement deleted successfully." });
    } catch (error: any) {
      const msg = error?.message ?? "";
      if (msg.includes("Invalid")) {
        res.status(400).json({ message: msg });
        return;
      }

      console.log(error);
      res.status(result === 500 ? 500 : 500).json({
        message: "Internal Server Error",
      });
    }
  }
}

export default AnnouncementController;
