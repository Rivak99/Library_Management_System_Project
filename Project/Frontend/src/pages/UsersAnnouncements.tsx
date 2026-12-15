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
  const [error, setError] = useState("");

  async function loadAnnouncements(type: string) {
    setError("");

    try {
      const data = await getAnnouncements(type);
      setAnnouncements(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  useEffect(() => {
    loadAnnouncements(selectedType);
  }, [selectedType]);

  return (
    <div className="flex min-h-screen overflow-x-clip">
      <section className="shrink-0">
        <Nav />
      </section>

      <main className="min-w-0 flex-1 px-4 py-6 text-blue sm:px-6 sm:py-8 md:px-10 md:py-10">
        <div className="mx-auto max-w-4xl">
          <header className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-blue sm:text-3xl">
                Library Announcements
              </h1>
              <p className="mt-1 text-sm text-blue">
                Updates on maintenance closures, new arrivals, and events.
              </p>
            </div>

            <AnnouncementTypeFilter
              selectedType={selectedType}
              onSelectType={setSelectedType}
            />
          </header>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
              {error}
            </div>
          )}

          {!error && announcements.length === 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-blue">
              No announcements found for this category.
            </div>
          )}

          {!error && announcements.length > 0 && (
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
