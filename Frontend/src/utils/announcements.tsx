import { VITE_URL } from "../config";
export interface AnnouncementItem {
  id: number;
  type: string;
  content: string;
  posted_at: string;
}

export const ANNOUNCEMENT_TYPES = [
  "all",
  "maintenance",
  "new arrivals",
  "events",
];

const ANNOUNCEMENTS_URL = `${VITE_URL}/api/auth/announcements`;

export function formatAnnouncementDate(dateValue: string): string {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return dateValue;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export async function getAnnouncements(
  type: string,
): Promise<AnnouncementItem[]> {
  let response: Response;

  if (type === "all") {
    response = await fetch(`${ANNOUNCEMENTS_URL}/announcements`, {
      credentials: "include",
    });
  } else {
    response = await fetch(`${ANNOUNCEMENTS_URL}/announcements/by-type`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ type }),
    });
  }

  if (response.status === 404) {
    return [];
  }

  if (!response.ok) {
    throw new Error("Could not load announcements");
  }

  return response.json();
}
