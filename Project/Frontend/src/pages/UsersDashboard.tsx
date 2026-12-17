import { useEffect, useState } from "react";
import PageShell from "../components/PageShell";
import BookCover from "../components/BookCover";
import SearchFilterBar from "../components/SearchFilterBar";

const API_BASE = "http://localhost:4000";

export interface BookItem {
  id: number;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  cover: string | null;
  available_copies: number;
  total_copies?: number;
}

export interface GenreItem {
  id: number;
  type: string;
}

export default function UsersDashboard() {
  const [books, setBooks] = useState<BookItem[]>([]);
  const [genres, setGenres] = useState<GenreItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [requestedBookIds, setRequestedBookIds] = useState<number[]>([]);
  const [submittingBookId, setSubmittingBookId] = useState<number | null>(null);
  const [requestError, setRequestError] = useState<{
    bookId: number;
    message: string;
  } | null>(null);

  async function loadGenres() {
    try {
      const response = await fetch(`${API_BASE}/api/auth/books/Genres`, {
        credentials: "include",
      });
      const data = await response.json().catch(() => []);
      if (response.ok && Array.isArray(data)) {
        setGenres(data);
      }
    } catch (err) {
      console.error("Failed to load genres:", err);
    }
  }

  async function loadBooks() {
    setErrorMsg("");
    try {
      const response = await fetch(`${API_BASE}/api/auth/books/Books`, {
        credentials: "include",
      });
      const data = await response.json().catch(() => ({}));

      if (response.status === 404) {
        setBooks([]);
        setErrorMsg(data.message || "No books found in the catalog.");
        return;
      }

      setBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error loading books:", err);
      setErrorMsg("Unable to load books right now. Please try again.");
    }
  }

  async function loadPendingRequests() {
    try {
      const response = await fetch(
        `${API_BASE}/api/auth/books/request/pending`,
        { credentials: "include" },
      );
      const data = await response.json().catch(() => ({}));
      if (response.ok && Array.isArray(data.bookIds)) {
        setRequestedBookIds(data.bookIds.map(Number));
      }
    } catch (err) {
      console.error("Failed to load pending requests:", err);
    }
  }

  useEffect(() => {
    loadGenres();
    loadBooks();
    loadPendingRequests();

    const intervalId = setInterval(() => {
      loadBooks();
      loadPendingRequests();
    }, 3000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (!requestError) return;
    const timeoutId = setTimeout(() => {
      setRequestError(null);
    }, 10000);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [requestError]);

  async function handleRequestBook(book: BookItem) {
    if (submittingBookId === book.id) return;

    setRequestError(null);
    const isRequested = requestedBookIds.includes(book.id);
    const endpoint = isRequested
      ? `${API_BASE}/api/auth/books/request/cancel`
      : `${API_BASE}/api/auth/books/request`;

    setSubmittingBookId(book.id);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ bookId: book.id }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (isRequested && response.status === 404) {
          setRequestedBookIds((prev) => prev.filter((id) => id !== book.id));
          await loadBooks();
          await loadPendingRequests();
          setRequestError({
            bookId: book.id,
            message:
              "This request is no longer pending (it may have already been approved).",
          });
          return;
        }

        setRequestError({
          bookId: book.id,
          message:
            response.status === 409
              ? data.message || "u can borrow this book one time or one copy"
              : data.message ||
                (isRequested
                  ? "Failed to cancel book request."
                  : "Failed to send book request."),
        });
        return;
      }

      if (data.book) {
        setBooks((prev) =>
          prev.map((item) =>
            item.id === book.id
              ? {
                  ...item,
                  available_copies: Number(data.book.available_copies),
                  total_copies: data.book.total_copies,
                }
              : item,
          ),
        );
      }

      setRequestedBookIds((prev) =>
        isRequested
          ? prev.filter((id) => id !== book.id)
          : [...new Set([...prev, book.id])],
      );
    } catch (err) {
      console.error("Error updating book request:", err);
      setRequestError({
        bookId: book.id,
        message: "Unable to complete request right now. Please try again.",
      });
    } finally {
      setSubmittingBookId(null);
    }
  }

  const searchLower = searchTerm.trim().toLowerCase();
  const filteredBooks = books.filter((book) => {
    const matchesSearch =
      !searchLower ||
      String(book.title ?? "")
        .toLowerCase()
        .includes(searchLower) ||
      String(book.author ?? "")
        .toLowerCase()
        .includes(searchLower);
    const matchesGenre = !selectedGenre || book.genre === selectedGenre;
    return matchesSearch && matchesGenre;
  });

  const emptyMessage = errorMsg
    ? errorMsg
    : filteredBooks.length === 0
      ? "No books match your current search or genre filter."
      : "";

  const genreOptions = genres.map((g) => ({ value: g.type, label: g.type }));

  return (
    <PageShell
      badge="Library Catalog"
      title="Explore Books"
      description="Browse available titles, filter by genre, and request copies to borrow."
    >
      <SearchFilterBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search by title or author..."
        selectedFilter={selectedGenre}
        onFilterChange={setSelectedGenre}
        filterAriaLabel="Genre"
        allOptionLabel="All Genres"
        options={genreOptions}
      />

      {emptyMessage ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center">
          <p className="text-sm text-slate-500">{emptyMessage}</p>
        </div>
      ) : (
        <section aria-label="Books list" className="flex flex-col gap-4">
          {filteredBooks.map((book) => {
            const isRequested = requestedBookIds.includes(book.id);
            const isSubmitting = submittingBookId === book.id;
            const isOutOfStock = Number(book.available_copies) <= 0;
            const itemError =
              requestError?.bookId === book.id ? requestError.message : "";

            return (
              <article
                key={book.id}
                className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition duration-150 hover:border-slate-300 hover:shadow-sm sm:flex-row sm:items-center sm:p-5"
              >
                <div className="flex items-start gap-5 sm:items-center">
                  <BookCover cover={book.cover} alt={book.title} />

                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                        {book.genre}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          isOutOfStock
                            ? "bg-rose-50 text-rose-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        Available quantity :{" "}
                        {!isOutOfStock ? book.available_copies : "Out of stock"}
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
                    <p className="mt-1 text-xs text-slate-400">
                      ISBN: {book.isbn}
                    </p>
                  </div>
                </div>

                <div className="flex w-full shrink-0 flex-col items-end sm:w-auto">
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => handleRequestBook(book)}
                    className={`w-full cursor-pointer rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 sm:w-auto ${
                      isRequested
                        ? "bg-red-600 hover:bg-red-700"
                        : "bg-blue-600 hover:bg-blue-700"
                    }`}
                  >
                    {isSubmitting
                      ? "Sending..."
                      : isRequested
                        ? "Cancel Request"
                        : isOutOfStock
                          ? "Out of Stock"
                          : "Request Book"}
                  </button>

                  {itemError && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">
                      {itemError}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </PageShell>
  );
}
