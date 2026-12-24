import { type Request, type Response } from "express";
declare class AnnouncementController {
    static getAllAnnouncements(req: Request, res: Response): Promise<void>;
    static getAnnoucementsByType(req: Request, res: Response): Promise<void>;
    static addAnnouncement(req: Request, res: Response): Promise<void>;
    static updateAnnouncement(req: Request, res: Response): Promise<void>;
    static deleteAnnouncementById(req: Request, res: Response): Promise<void>;
}
export default AnnouncementController;
//# sourceMappingURL=announcement_controller.d.ts.map