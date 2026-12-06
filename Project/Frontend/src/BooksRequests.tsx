import { useEffect, useState } from "react";
import Nav from "../components/Nav";

const API_BASE = "http://localhost:4000";

export interface BookRequestItem {
  id?: number;
  loan_id?: number;
  user_id?: number;
  username?: string;
  book_id: number;
  title?: string;
  author?: string;
  genre?: string;
  cover?: string | null;
  reading_days?: number;
  request_date?: string | null;
  borrow_date?: string | null;
  due_date?: string | null;
  return_date?: string | null;
  status: "pending" | "approved" | "returned" | "overdue" | string;
}

function resolveCoverUrl(cover?: string | null): string | undefined {
  if (!cover || !cover.trim()) return undefined;
  const trimmed = cover.trim().replace(/\\/g, "/");

  const normalizedPath = trimmed.replace(/^\/+/, "");
  if (normalizedPath.startsWith("uploads/")) {
    return `${API_BASE}/${normalizedPath}`;
  }

  return `${API_BASE}/uploads/booksCover/${normalizedPath}`;
}

function parseDateSafe(value: string): Date | null {
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]) - 1;
    const day = Number(dateOnlyMatch[3]);
    return new Date(year, month, day);
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

function formatDdMmYyyy(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = String(date.getFullYear());
  return `${day}-${month}-${year}`;
}

function getRequestDateLabel(reqItem: BookRequestItem): string {
  const raw = reqItem.request_date ?? reqItem.borrow_date;
  if (!raw) return "—";
  const parsed = parseDateSafe(raw);
  return parsed ? formatDdMmYyyy(parsed) : "—";
}

function getDueDateLabel(reqItem: BookRequestItem): string {
  const baseRaw = reqItem.request_date ?? reqItem.borrow_date;
  if (baseRaw && typeof reqItem.reading_days === "number") {
    const base = parseDateSafe(baseRaw);
    if (base) {
      const due = new Date(base);
      due.setDate(due.getDate() + reqItem.reading_days);
      return formatDdMmYyyy(due);
    }
  }

  if (reqItem.due_date) {
    const parsed = parseDateSafe(reqItem.due_date);
    if (parsed) return formatDdMmYyyy(parsed);
  }

  return "—";
}

export default function BooksRequests() {
  const [requests, setRequests] = useState<BookRequestItem[]>([]);
  const [errorMsg, setErrorMsg] = useState<string>("");

  async function loadBookRequests(): Promise<void> {
    setErrorMsg("");

    try {
      const response = await fetch(`${API_BASE}/api/auth/books/BooksRequests`, {
        credentials: "include",
      });
      const data = (await response.json()) as
        | BookRequestItem[]
        | { message?: string };

      if (response.status === 404) {
        setRequests([]);
        setErrorMsg(
          !Array.isArray(data) && data?.message
            ? data.message
            : "No book requests found.",
        );
        return;
      }

      if (!response.ok) {
        setErrorMsg(
          !Array.isArray(data) && data?.message
            ? data.message
            : `Failed to load book requests (status ${response.status}).`,
        );
        return;
      }

      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error loading book requests:", err);
      setErrorMsg("Unable to load book requests right now. Please try again.");
    }
  }

  useEffect(() => {
    void loadBookRequests();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <aside className="shrink-0">
        <Nav />
      </aside>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 font-sans sm:px-8 sm:py-8">
        <header className="mb-7 border-b border-slate-200/80 pb-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-blue-700">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            Loan Requests
          </div>
          <h1 className="mt-2.5 bg-gradient-to-r from-slate-900 via-slate-800 to-blue-700 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl">
            Books Requests
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">
            Review pending loan requests from members and approve them for
            pickup.
          </p>
        </header>

        {errorMsg && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center">
            <p className="text-sm text-slate-500">{errorMsg}</p>
          </div>
        )}

        {!errorMsg && requests.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center">
            <p className="text-sm text-slate-500">
              There are no pending book requests right now.
            </p>
          </div>
        )}

        {!errorMsg && requests.length > 0 && (
          <section
            aria-label="Books requests list"
            className="flex flex-col gap-4"
          >
            {requests.map((reqItem, index) => {
              const coverSrc = resolveCoverUrl(reqItem.cover);
              const itemKey = reqItem.loan_id ?? reqItem.id ?? index;
              const titleText = reqItem.title ?? `Book #${reqItem.book_id}`;

              return (
                <article
                  key={itemKey}
                  className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition duration-150 hover:border-slate-300 hover:shadow-sm sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="flex items-start gap-5 sm:items-center">
                    <div className="h-36 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:h-40 sm:w-28">
                      {coverSrc ? (
                        <img
                          src={coverSrc}
                          alt={titleText}
                          className="block h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-50 to-slate-200 px-2 text-center text-xs font-semibold text-slate-400">
                          <span>No Cover</span>
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        {reqItem.genre && (
                          <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                            {reqItem.genre}
                          </span>
                        )}
                        <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                          {reqItem.status}
                        </span>
                      </div>

                      <h2
                        title={titleText}
                        className="truncate text-lg font-bold text-slate-900"
                      >
                        {titleText}
                      </h2>
                      <p className="mt-0.5 text-sm text-slate-600">
                        {reqItem.author
                          ? `by ${reqItem.author}`
                          : `Book ID: ${reqItem.book_id}`}
                        {reqItem.username
                          ? ` • Requested by ${reqItem.username}`
                          : reqItem.user_id
                            ? ` • User ID: ${reqItem.user_id}`
                            : ""}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                        <span className="text-slate-500">
                          Request date:{" "}
                          <strong className="font-semibold text-slate-700">
                            {getRequestDateLabel(reqItem)}
                          </strong>
                        </span>
                        <span className="font-semibold text-amber-700">
                          Due date:{" "}
                          <span className="rounded-md bg-amber-50 px-2 py-0.5 font-bold text-amber-800">
                            {getDueDateLabel(reqItem)}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="w-full shrink-0 sm:w-auto">
                    <button
                      type="button"
                      className="w-full cursor-pointer rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 sm:w-auto"
                    >
                      Approve
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}
