const API_BASE = "http://localhost:4000";

interface BookCoverProps {
  cover?: string | null;
  alt: string;
  folder?: "BookCover" | "booksCover";
}

export default function BookCover({
  cover,
  alt,
  folder = "booksCover",
}: BookCoverProps) {
  let coverSrc: string | undefined;

  if (cover && cover.trim()) {
    const cleanPath = cover.trim().replace(/\\/g, "/").replace(/^\/+/, "");
    coverSrc = cleanPath.startsWith("uploads/")
      ? `${API_BASE}/${cleanPath}`
      : `${API_BASE}/uploads/${folder}/${cleanPath}`;
  }

  return (
    <div className="h-36 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:h-40 sm:w-28">
      {coverSrc ? (
        <img
          src={coverSrc}
          alt={alt}
          className="block h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-slate-100 px-2 text-center text-xs font-semibold text-slate-400">
          No Cover
        </div>
      )}
    </div>
  );
}
