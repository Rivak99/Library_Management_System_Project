import type { announcementType } from "../types/announcements_types.js";
declare class AnnouncementModel {
    static getAnnoucementsByType(type: string): Promise<announcementType[]>;
    static getAllAnnouncements(): Promise<announcementType[]>;
    static AddAnnouncement(type: string, content: string): Promise<boolean>;
    static updateAnnouncement(id: number, type: string, content: string): Promise<boolean>;
    static deleteAnnouncementById(id: number): Promise<boolean>;
}
export default AnnouncementModel;
//# sourceMappingURL=announcements_model.d.ts.map