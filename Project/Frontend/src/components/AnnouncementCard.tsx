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
  return (
    <article className="min-w-0 rounded-xl border border-slate-200 border-l-4 border-l-blue bg-white p-4 text-blue shadow-xs sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <span className="rounded-full bg-blue/10 px-2.5 py-1 text-xs font-semibold text-blue">
          {item.type}
        </span>
        <time className="text-xs text-slate-400">
          {formatAnnouncementDate(item.posted_at)}
        </time>
      </div>

      {children ? (
        children
      ) : (
        <p className="mt-3 wrap-break-word text-sm leading-relaxed text-blue">
          {item.content}
        </p>
      )}
    </article>
  );
}
