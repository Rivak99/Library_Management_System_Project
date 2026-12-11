import { useEffect, useState } from "react";
import Nav from "../components/Nav";

const API_BASE = "http://localhost:4000";

export interface BorrowedBookItem {
  loan_id: number;
  book_id: number;
  title: string;
  author: string;
  genre: string;
  cover: string | null;
  reading_days: number;
  request_date: string;
  borrow_date: string | null;
  due_date: string | null;
  return_date: string | null;
  status: "pending" | "approved" | "returned" | "overdue";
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

function getBorrowedDateLabel(book: BorrowedBookItem): string {
  if (!book.borrow_date) return "—";
  const parsed = parseDateSafe(book.borrow_date);
  return parsed ? formatDdMmYyyy(parsed) : "—";
}

function getDueDateLabel(book: BorrowedBookItem): string {
  if (book.borrow_date && typeof book.reading_days === "number") {
    const base = parseDateSafe(book.borrow_date);
    if (base) {
      const due = new Date(base);
      due.setDate(due.getDate() + book.reading_days);
      return formatDdMmYyyy(due);
    }
  }

  if (book.due_date) {
    const parsed = parseDateSafe(book.due_date);
    if (parsed) return formatDdMmYyyy(parsed);
  }

  return "—";
}

function getStatusBadgeClasses(status: string): string {
  switch (status.trim().toLowerCase()) {
    case "pending":
      return "bg-amber-50 text-amber-700";
    case "approved":
      return "bg-emerald-50 text-emerald-700";
    case "returned":
      return "bg-blue-50 text-blue-700";
    case "overdue":
      return "bg-rose-50 text-rose-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

export default function Borrowed_books() {
  const [borrowedBooks, setBorrowedBooks] = useState<BorrowedBookItem[]>([]);
  const [errorMsg, setErrorMsg] = useState<string>("");

  async function loadBorrowedBooks(): Promise<void> {
    setErrorMsg("");

    try {
      const response = await fetch(`${API_BASE}/api/auth/books/BorrowedBooks`, {
        credentials: "include",
      });
      const data = (await response.json()) as
        | BorrowedBookItem[]
        | { message?: string };

      if (response.status === 404) {
        setBorrowedBooks([]);
        setErrorMsg(
          !Array.isArray(data) && data?.message
            ? data.message
            : "You have no borrowed books.",
        );
        return;
      }

      if (!response.ok) {
        setErrorMsg(
          !Array.isArray(data) && data?.message
            ? data.message
            : `Failed to load borrowed books (status ${response.status}).`,
        );
        return;
      }

      setBorrowedBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error loading borrowed books:", err);
      setErrorMsg("Unable to load borrowed books right now. Please try again.");
    }
  }

  useEffect(() => {
    loadBorrowedBooks();
  }, []);

  const hasOverdueBooks = borrowedBooks.some(
    (book) => String(book.status).trim().toLowerCase() === "overdue",
  );

  return (
    <div className="flex min-h-screen  text-slate-900">
      <section className="sbl-09">
        <Nav />
      </section>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 font-sans sm:px-8 sm:py-8">
        <header className="mb-7 border-b border-slate-200/80 pb-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-blue-700">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            My Loans
          </div>
          <h1 className="mt-2.5 bg-gradient-to-r from-slate-900 via-slate-800 to-blue-700 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl">
            Borrowed Books
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">
            View books currently borrowed on your account and return them when
            you are finished.
          </p>
        </header>

        {hasOverdueBooks && (
          <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
            One or more of your borrowed books are overdue. Your account is
            suspended until all overdue books are returned.
          </div>
        )}

        {errorMsg && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center">
            <p className="text-sm text-slate-500">{errorMsg}</p>
          </div>
        )}

        {!errorMsg && borrowedBooks.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center">
            <p className="text-sm text-slate-500">
              You don&apos;t have any borrowed books right now.
            </p>
          </div>
        )}

        {!errorMsg && borrowedBooks.length > 0 && (
          <section
            aria-label="Borrowed books list"
            className="flex flex-col gap-4"
          >
            {borrowedBooks.map((book) => {
              const coverSrc = resolveCoverUrl(book.cover);

              return (
                <article
                  key={book.loan_id}
                  className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition duration-150 hover:border-slate-300 hover:shadow-sm sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="flex items-start gap-5 sm:items-center">
                    <div className="h-36 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:h-40 sm:w-28">
                      {coverSrc ? (
                        <img
                          src={coverSrc}
                          alt={book.title}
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
                        <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                          {book.genre}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClasses(book.status)}`}
                        >
                          {book.status}
                        </span>
                      </div>

                      <h2
                        title={book.title}
                        className="truncate text-lg font-bold text-slate-900"
                      >
                        {book.title}
                      </h2>
                      <p className="mt-0.5 text-sm text-slate-600">
                        by {book.author}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                        <span className="text-slate-500">
                          Borrowed date:{" "}
                          <strong className="font-semibold text-slate-700">
                            {getBorrowedDateLabel(book)}
                          </strong>
                        </span>
                        <span className="font-semibold text-amber-700">
                          Due date:{" "}
                          <span className="rounded-md bg-amber-50 px-2 py-0.5 font-bold text-amber-800">
                            {getDueDateLabel(book)}
                          </span>
                        </span>
                      </div>
                    </div>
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
