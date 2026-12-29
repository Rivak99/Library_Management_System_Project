import { useEffect, useState } from "react";
import Nav from "../components/Nav";
import AnnouncementTypeFilter from "../components/AnnouncementTypeFilter";
import AnnouncementCard from "../components/AnnouncementCard";
import {
  getAnnouncements,
  type AnnouncementItem,
} from "../utils/announcements";
import { VITE_URL } from "../config";
const ANNOUNCEMENTS_URL = `${VITE_URL}/api/auth/announcements`;

export default function AdminAnnouncements() {
  const [selectedType, setSelectedType] = useState("all");
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const [newType, setNewType] = useState("maintenance");
  const [newContent, setNewContent] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editType, setEditType] = useState("maintenance");
  const [editContent, setEditContent] = useState("");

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

  async function AddAnnouncement() {
    setActionError("");

    const response = await fetch(`${ANNOUNCEMENTS_URL}/AddAnnouncement`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ type: newType, content: newContent }),
    });

    await response.json().catch(() => null);
    if (!response.ok) {
      setActionError("Failed to add announcement");
      return;
    }

    setNewContent("");
    loadAnnouncements(selectedType);
  }

  async function UpdateAnnouncement(id: number) {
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

  async function DeleteAnnouncement(id: number) {
    setActionError("");

    const response = await fetch(`${ANNOUNCEMENTS_URL}/DeleteAnnouncement`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ id }),
    });

    await response.json().catch(() => null);
    if (!response.ok) {
      setActionError("Failed to delete announcement");
      return;
    }

    loadAnnouncements(selectedType);
  }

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

          <section className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
            <h2 className="text-base font-bold text-blue">
              Add New Announcement
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="new-announcement-type"
                  className="block text-sm font-semibold text-blue"
                >
                  Type
                </label>
                <select
                  id="new-announcement-type"
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-blue"
                >
                  <option value="maintenance">Maintenance</option>
                  <option value="new arrivals">New Arrivals</option>
                  <option value="events">Events</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="new-announcement-content"
                  className="block text-sm font-semibold text-blue"
                >
                  Content
                </label>
                <textarea
                  id="new-announcement-content"
                  rows={2}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Write announcement details..."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-blue"
                />
              </div>
            </div>

            {actionError && (
              <p className="mt-3 text-sm font-medium text-red-800">
                {actionError}
              </p>
            )}

            <div className="mt-4 flex justify-stretch sm:justify-end">
              <button
                type="button"
                onClick={AddAnnouncement}
                className="w-full cursor-pointer rounded-lg bg-blue px-4 py-2 text-xs font-semibold text-white sm:w-auto"
              >
                Publish Announcement
              </button>
            </div>
          </section>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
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
              {announcements.map((item) => {
                const isEditing = editingId === item.id;

                return (
                  <AnnouncementCard key={item.id} item={item}>
                    {isEditing ? (
                      <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                        <div className="w-full sm:max-w-xs">
                          <label className="block text-sm font-semibold text-blue">
                            Type
                          </label>
                          <select
                            value={editType}
                            onChange={(e) => setEditType(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-blue"
                          >
                            <option value="maintenance">Maintenance</option>
                            <option value="new arrivals">New Arrivals</option>
                            <option value="events">Events</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-blue">
                            Content
                          </label>
                          <textarea
                            rows={3}
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-blue"
                          />
                        </div>

                        <div className="flex flex-wrap justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => UpdateAnnouncement(item.id)}
                            className="cursor-pointer rounded-lg bg-blue px-3.5 py-1.5 text-xs font-semibold text-white"
                          >
                            Save Changes
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="mt-3 wrap-break-word text-sm leading-relaxed text-blue">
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
                            className="cursor-pointer rounded-lg border border-[#2c4b7c]/25 bg-[#2c4b7c]/5 px-3 py-1.5 text-xs font-semibold text-blue"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => DeleteAnnouncement(item.id)}
                            className="cursor-pointer rounded-lg border border-[#6e2348]/25 bg-[#6e2348]/5 px-3 py-1.5 text-xs font-semibold text-[#6e2348]"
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
