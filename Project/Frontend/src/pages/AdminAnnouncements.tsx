import { useEffect, useState } from "react";
import Nav from "../components/Nav";
import AnnouncementTypeFilter from "../components/AnnouncementTypeFilter";
import AnnouncementCard from "../components/AnnouncementCard";
import {
  getAnnouncements,
  type AnnouncementItem,
} from "../utils/announcements";

const ANNOUNCEMENTS_URL = "http://localhost:4000/api/auth/announcements";

export default function AdminAnnouncements() {
  const [selectedType, setSelectedType] = useState("all");
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const [newType, setNewType] = useState("maintenance");
  const [newContent, setNewContent] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editType, setEditType] = useState("maintenance");
  const [editContent, setEditContent] = useState("");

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

  async function handleAddAnnouncement() {
    setActionError("");

    const response = await fetch(`${ANNOUNCEMENTS_URL}/AddAnnouncement`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ type: newType, content: newContent }),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      setActionError(data?.message || "Failed to add announcement");
      return;
    }

    setNewContent("");
    loadAnnouncements(selectedType);
  }

  async function handleUpdateAnnouncement(id: number) {
    setActionError("");

    const response = await fetch(`${ANNOUNCEMENTS_URL}/UpdateAnnouncement`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ id, type: editType, content: editContent }),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      setActionError(data?.message || "Failed to update announcement");
      return;
    }

    setEditingId(null);
    loadAnnouncements(selectedType);
  }

  async function handleDeleteAnnouncement(id: number) {
    setActionError("");

    const response = await fetch(`${ANNOUNCEMENTS_URL}/DeleteAnnouncement`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ id }),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      setActionError(data?.message || "Failed to delete announcement");
      return;
    }

    if (editingId === id) {
      setEditingId(null);
    }
    loadAnnouncements(selectedType);
  }

  return (
    <div className="flex min-h-screen">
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

            <AnnouncementTypeFilter
              selectedType={selectedType}
              onSelectType={setSelectedType}
            />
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
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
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
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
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
                className="rounded-lg bg-[#2c4b7c] px-4 py-2 text-xs font-semibold text-white"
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
                const isEditing = editingId === item.id;

                return (
                  <AnnouncementCard key={item.id} item={item}>
                    {isEditing ? (
                      <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                        <div className="max-w-xs">
                          <label className="block text-xs font-semibold text-slate-600">
                            Type
                          </label>
                          <select
                            value={editType}
                            onChange={(e) => setEditType(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-800"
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
                            className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
                          />
                        </div>

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateAnnouncement(item.id)}
                            className="rounded-lg bg-[#2c4b7c] px-3.5 py-1.5 text-xs font-semibold text-white"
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
                              setActionError("");
                              setEditingId(item.id);
                              setEditType(item.type);
                              setEditContent(item.content);
                            }}
                            className="rounded-lg border border-[#2c4b7c]/25 bg-[#2c4b7c]/5 px-3 py-1.5 text-xs font-semibold text-[#2c4b7c]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAnnouncement(item.id)}
                            className="rounded-lg border border-[#6e2348]/25 bg-[#6e2348]/5 px-3 py-1.5 text-xs font-semibold text-[#6e2348]"
                          >
                            Delete
                          </button>
                        </div>
                      </>
                    )}
                  </AnnouncementCard>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
