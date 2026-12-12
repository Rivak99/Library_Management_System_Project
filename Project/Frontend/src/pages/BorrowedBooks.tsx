import { useEffect, useState } from "react";
import PageShell from "../components/PageShell";
import BookCover from "../components/BookCover";
import LoanStatusBadge from "../components/LoanStatusBadge";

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

function formatDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = String(date.getFullYear());
  return `${day}-${month}-${year}`;
}

function getDueDateLabel(book: BorrowedBookItem): string {
  if (book.borrow_date && typeof book.reading_days === "number") {
    const due = new Date(book.borrow_date);
    if (!Number.isNaN(due.getTime())) {
      due.setDate(due.getDate() + book.reading_days);
      return formatDate(due.toISOString());
    }
  }

  if (book.due_date) {
    return formatDate(book.due_date);
  }

  return "—";
}

export default function Borrowed_books() {
  const [borrowedBooks, setBorrowedBooks] = useState<BorrowedBookItem[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  async function loadBorrowedBooks() {
    setErrorMsg("");

    try {
      const response = await fetch(`${API_BASE}/api/auth/books/BorrowedBooks`, {
        credentials: "include",
      });
      const data = await response.json().catch(() => ({}));

      if (response.status === 404) {
        setBorrowedBooks([]);
        setErrorMsg(data.message || "You have no borrowed books.");
        return;
      }

      if (!response.ok) {
        setErrorMsg(
          data.message ||
            `Failed to load borrowed books (status ${response.status}).`,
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

    const intervalId = setInterval(() => {
      loadBorrowedBooks();
    }, 3000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  const hasOverdueBooks = borrowedBooks.some(
    (book) => String(book.status).toLowerCase() === "overdue",
  );

  return (
    <PageShell
      badge="My Loans"
      title="Borrowed Books"
      description="View books currently borrowed on your account and return them when you are finished."
    >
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
          {borrowedBooks.map((book) => (
            <article
              key={book.loan_id}
              className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition duration-150 hover:border-slate-300 hover:shadow-sm sm:flex-row sm:items-center sm:p-5"
            >
              <div className="flex items-start gap-5 sm:items-center">
                <BookCover cover={book.cover} alt={book.title} />

                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                      {book.genre}
                    </span>
                    <LoanStatusBadge status={book.status} />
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
                        {formatDate(book.borrow_date)}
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
          ))}
        </section>
      )}
    </PageShell>
  );
}
