import { useEffect, useState } from "react";
import Nav from "../components/Nav";
import AnnouncementTypeFilter from "../components/AnnouncementTypeFilter";
import AnnouncementCard from "../components/AnnouncementCard";
import {
  getAnnouncements,
  type AnnouncementItem,
} from "../utils/announcements";

export default function UsersAnnouncements() {
  const [selectedType, setSelectedType] = useState("all");
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAnnouncements(type: string) {
    setLoading(true);
    setError("");

    try {
      const data = await getAnnouncements(type);
      setAnnouncements(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnnouncements(selectedType);
  }, [selectedType]);

  return (
    <div className="flex min-h-screen">
      <section className="sbl-09">
        <Nav />
      </section>

      <main className="mr-[20%] flex-1 py-10 text-slate-800 md:px-10">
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

            <AnnouncementTypeFilter
              selectedType={selectedType}
              onSelectType={setSelectedType}
            />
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
              {announcements.map((item) => (
                <AnnouncementCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
