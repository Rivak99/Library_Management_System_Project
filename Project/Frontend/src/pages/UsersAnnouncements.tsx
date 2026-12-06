import { useEffect, useState } from "react";
import "../index.css";
import Nav from "../components/Nav";

interface AnnouncementItem {
  id: number;
  type: string;
  content: string;
  posted_at: string;
}
const ANNOUNCEMENT_TYPES = ["all", "maintenance", "new arrivals", "events"];

function formatDate(dateValue: string): string {
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return dateValue;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function UsersAnnoucements() {
  const [selectedType, setSelectedType] = useState<string>("all");
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    async function fetchAnnouncements() {
      setLoading(true);
      setError(null);

      try {
        const endpoint =
          selectedType === "all"
            ? "http://localhost:4000/api/auth/announcements/announcements"
            : "http://localhost:4000/api/auth/announcements/announcements/by-type";

        const options: RequestInit =
          selectedType === "all"
            ? { method: "GET", credentials: "include" }
            : {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ type: selectedType }),
              };

        const response = await fetch(endpoint, options);

        if (response.status === 404) {
          if (!isCancelled) {
            setAnnouncements([]);
          }
          return;
        }

        if (!response.ok) {
          throw new Error("Failed to fetch announcements");
        }

        const data: AnnouncementItem[] = await response.json();
        if (!isCancelled) {
          setAnnouncements(data);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err instanceof Error ? err.message : "Something went wrong");
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    fetchAnnouncements();

    return () => {
      isCancelled = true;
    };
  }, [selectedType]);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <section className="sbl-09">
        <Nav />
      </section>

      <main className="flex-1 py-10 text-slate-800 mr-[20%] md:px-10">
        <div className="mx-auto max-w-4xl">
          <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <h1 className="text-2xl font-bold text-[#2c4b7c] sm:text-3xl">
                Library Announcements
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Updates on maintenance closures, new arrivals, and events.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {ANNOUNCEMENT_TYPES.map((typeOption) => {
                const active = selectedType === typeOption;
                return (
                  <button
                    key={typeOption}
                    type="button"
                    onClick={() => setSelectedType(typeOption)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "bg-[#2c4b7c] text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {typeOption}
                  </button>
                );
              })}
            </div>
          </header>

          {loading && (
            <p className="py-8 text-sm text-slate-500">
              Loading announcements...
            </p>
          )}

          {!loading && error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {error}
            </div>
          )}

          {!loading && !error && announcements.length === 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
              No announcements found for this category.
            </div>
          )}

          {!loading && !error && announcements.length > 0 && (
            <div className="flex flex-col gap-4">
              {announcements.map((item) => {
                const isMaintenance = item.type === "maintenance";
                return (
                  <article
                    key={item.id}
                    className={`rounded-xl border p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${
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
                        {formatDate(item.posted_at)}
                      </time>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-700">
                      {item.content}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
