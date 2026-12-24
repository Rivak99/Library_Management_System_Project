import type { announcementType } from "../types/announcements_types.js";
declare class AnnouncementService {
    static getAnnoucementsByType(type: string): Promise<announcementType[] | number>;
    static getAllAnnouncements(): Promise<announcementType[] | 404 | 500>;
    static addAnnouncement(type: string, content: string): Promise<number>;
    static updateAnnouncement(id: number, type: string, content: string): Promise<boolean | 500>;
    static deleteAnnouncementById(id: number): Promise<boolean | 500>;
}
export default AnnouncementService;
//# sourceMappingURL=announcements_service.d.ts.map