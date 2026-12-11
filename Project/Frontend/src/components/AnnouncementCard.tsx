import {
  formatAnnouncementDate,
  type AnnouncementItem,
} from "../utils/announcements";

interface AnnouncementCardProps {
  item: AnnouncementItem;
  children?: React.ReactNode;
}

export default function AnnouncementCard({
  item,
  children,
}: AnnouncementCardProps) {
  const isMaintenance = item.type === "maintenance";

  return (
    <article
      className={`rounded-xl border p-5 shadow-xs ${
        isMaintenance
          ? "border-[#6e2348]/25 border-l-4 border-l-[#6e2348] bg-[#fffbfc]"
          : "border-slate-200 border-l-4 border-l-[#2c4b7c] bg-white"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            isMaintenance
              ? "bg-[#6e2348]/10 text-[#6e2348]"
              : "bg-[#2c4b7c]/10 text-[#2c4b7c]"
          }`}
        >
          {item.type}
        </span>
        <time className="text-xs text-slate-400">
          {formatAnnouncementDate(item.posted_at)}
        </time>
      </div>

      {children ? (
        children
      ) : (
        <p className="mt-3 text-sm leading-relaxed text-slate-700">
          {item.content}
        </p>
      )}
    </article>
  );
}
