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

export default function AdminAnnouncements() {
  const [selectedType, setSelectedType] = useState<string>("all");
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  const [newType, setNewType] = useState<string>("maintenance");
  const [newContent, setNewContent] = useState<string>("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editType, setEditType] = useState<string>("maintenance");
  const [editContent, setEditContent] = useState<string>("");

  useEffect(() => {
    let isCancelled = false;

    async function fetchAnnouncements(): Promise<void> {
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
      } catch (err: unknown) {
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
  }, [selectedType, refreshKey]);

  async function handleAddAnnouncement(): Promise<void> {
    setActionError(null);

    try {
      const response = await fetch(
        "http://localhost:4000/api/auth/announcements/AddAnnouncement",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ type: newType, content: newContent }),
        },
      );

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.message || "Failed to add announcement");
      }

      setNewContent("");
      setRefreshKey((prev) => prev + 1);
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : "Failed to add announcement",
      );
    }
  }

  async function handleUpdateAnnouncement(id: number): Promise<void> {
    console.log({ id });
    setActionError(null);

    try {
      const response = await fetch(
        "http://localhost:4000/api/auth/announcements/UpdateAnnouncement",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ id, type: editType, content: editContent }),
        },
      );

      const data = await response.json().catch(() => null);

      console.log("Update response:", response.status, data);
      if (!response.ok) {
        throw new Error(data?.message || "Failed to update announcement");
      }

      setEditingId(null);
      setRefreshKey((prev) => prev + 1);
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : "Failed to update announcement",
      );
    }
  }

  async function handleDeleteAnnouncement(id: number): Promise<void> {
    setActionError(null);

    try {
      const response = await fetch(
        "http://localhost:4000/api/auth/announcements/DeleteAnnouncement",
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ id }),
        },
      );

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.message || "Failed to delete announcement");
      }

      if (editingId === id) {
        setEditingId(null);
      }
      setRefreshKey((prev) => prev + 1);
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : "Failed to delete announcement",
      );
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <section className="sbl-09">
        <Nav />
      </section>

      <main className="flex-1 py-10 text-slate-800 md:px-10">
        <div className="mx-auto max-w-4xl">
          <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <h1 className="text-2xl font-bold text-[#2c4b7c] sm:text-3xl">
                Manage Announcements
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Publish new announcements, edit existing posts, or remove
                outdated notices.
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

          <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-base font-bold text-slate-900">
              Add New Announcement
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="new-announcement-type"
                  className="block text-xs font-semibold text-slate-600"
                >
                  Type
                </label>
                <select
                  id="new-announcement-type"
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-[#2c4b7c] focus:bg-white focus:outline-none"
                >
                  <option value="maintenance">Maintenance</option>
                  <option value="new arrivals">New Arrivals</option>
                  <option value="events">Events</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="new-announcement-content"
                  className="block text-xs font-semibold text-slate-600"
                >
                  Content
                </label>
                <textarea
                  id="new-announcement-content"
                  rows={2}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Write announcement details..."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-[#2c4b7c] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {actionError && (
              <p className="mt-3 text-xs font-medium text-rose-600">
                {actionError}
              </p>
            )}

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleAddAnnouncement}
                className="rounded-lg bg-[#2c4b7c] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#233d66]"
              >
                Publish Announcement
              </button>
            </div>
          </section>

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
                const isEditing = editingId === item.id;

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

                    {isEditing ? (
                      <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                        <div className="max-w-xs">
                          <label className="block text-xs font-semibold text-slate-600">
                            Type
                          </label>
                          <select
                            value={editType}
                            onChange={(e) => setEditType(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-800 focus:border-[#2c4b7c] focus:bg-white focus:outline-none"
                          >
                            <option value="maintenance">Maintenance</option>
                            <option value="new arrivals">New Arrivals</option>
                            <option value="events">Events</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-600">
                            Content
                          </label>
                          <textarea
                            rows={3}
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-[#2c4b7c] focus:bg-white focus:outline-none"
                          />
                        </div>

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateAnnouncement(item.id)}
                            className="rounded-lg bg-[#2c4b7c] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#233d66]"
                          >
                            Save Changes
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="mt-3 text-sm leading-relaxed text-slate-700">
                          {item.content}
                        </p>

                        <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                          <button
                            type="button"
                            onClick={() => {
                              setActionError(null);
                              setEditingId(item.id);
                              setEditType(item.type);
                              setEditContent(item.content);
                            }}
                            className="rounded-lg border border-[#2c4b7c]/25 bg-[#2c4b7c]/5 px-3 py-1.5 text-xs font-semibold text-[#2c4b7c] transition hover:bg-[#2c4b7c]/15"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAnnouncement(item.id)}
                            className="rounded-lg border border-[#6e2348]/25 bg-[#6e2348]/5 px-3 py-1.5 text-xs font-semibold text-[#6e2348] transition hover:bg-[#6e2348]/15"
                          >
                            Delete
                          </button>
                        </div>
                      </>
                    )}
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
