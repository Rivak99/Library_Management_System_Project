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
    }, 2000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (!requestError) return;

    const timeoutId = setTimeout(() => {
      setRequestError(null);
    }, 8000);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [requestError]);

  async function handleRequestBook(book: BookItem) {
    const isRequested = requestedBookIds.includes(book.id);
    const isOutOfStock = Number(book.available_copies) <= 0;

    if (isOutOfStock && !isRequested) return;

    setRequestError(null);

    setRequestedBookIds(
      isRequested
        ? requestedBookIds.filter((id) => id !== book.id)
        : [...requestedBookIds, book.id],
    );

    const endpoint = isRequested
      ? `${API_BASE}/api/auth/books/request/cancel`
      : `${API_BASE}/api/auth/books/request`;

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ bookId: book.id }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        let message = isRequested
          ? "Failed to cancel book request."
          : "Failed to send book request.";

        if (isRequested && response.status === 404) {
          message =
            "This request is no longer pending (it may have already been approved).";
        } else if (data.message) {
          message = data.message;
        } else if (response.status === 409) {
          message = "You can borrow only one copy of this book.";
        }

        setRequestError({ bookId: book.id, message });
        loadBooks();
        loadPendingRequests();
        return;
      }

      loadBooks();
      loadPendingRequests();
    } catch (err) {
      console.error("Error updating book request:", err);
      setRequestError({
        bookId: book.id,
        message: "Unable to complete request right now. Please try again.",
      });
      loadBooks();
      loadPendingRequests();
    }
  }

  const query = searchTerm.trim().toLowerCase();
  const filteredBooks: BookItem[] = [];

  for (const book of books) {
    const titleMatch = book.title?.toLowerCase().includes(query);
    const authorMatch = book.author?.toLowerCase().includes(query);

    if (query && !titleMatch && !authorMatch) {
      continue;
    }

    if (selectedGenre && book.genre !== selectedGenre) {
      continue;
    }

    filteredBooks.push(book);
  }

  let emptyMessage = "";
  if (errorMsg) {
    emptyMessage = errorMsg;
  } else if (filteredBooks.length === 0) {
    emptyMessage = "No books match your current search or genre filter.";
  }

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
          <p className="text-base text-blue">{emptyMessage}</p>
        </div>
      ) : (
        <section aria-label="Books list" className="flex flex-col gap-4">
          {filteredBooks.map((book) => {
            const isRequested = requestedBookIds.includes(book.id);
            const isOutOfStock = Number(book.available_copies) <= 0;
            const itemError =
              requestError?.bookId === book.id ? requestError.message : "";

            let buttonLabel = "Request Book";
            if (isRequested) {
              buttonLabel = "Cancel Request";
            } else if (isOutOfStock) {
              buttonLabel = "Out of Stock";
            }

            return (
              <article
                key={book.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition duration-150 hover:border-slate-300 hover:shadow-sm sm:gap-5 sm:p-5 md:flex-row md:items-center"
              >
                <div className="flex min-w-0 flex-1 items-start gap-4 sm:items-center sm:gap-5">
                  <BookCover cover={book.cover} alt={book.title} />

                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue">
                        {book.genre}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${
                          isOutOfStock
                            ? "bg-rose-50 text-rose-800"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        Available :{" "}
                        {!isOutOfStock ? book.available_copies : "Out of stock"}
                      </span>
                    </div>

                    <h2
                      title={book.title}
                      className="truncate text-lg font-bold text-blue sm:text-xl"
                    >
                      {book.title}
                    </h2>
                    <p className="mt-1 text-base text-blue">by {book.author}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      ISBN: {book.isbn}
                    </p>
                  </div>
                </div>

                <div className="flex w-full shrink-0 flex-col items-stretch md:w-auto md:items-end">
                  <button
                    type="button"
                    disabled={isOutOfStock && !isRequested}
                    onClick={() => handleRequestBook(book)}
                    className={`w-auto cursor-pointer rounded-xl px-6 py-3 text-base font-semibold text-white transition active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 ${
                      isRequested
                        ? "bg-red-700 hover:bg-red-800"
                        : "bg-blue hover:bg-blue-800"
                    }`}
                  >
                    {buttonLabel}
                  </button>

                  {itemError && (
                    <p className="mt-2 text-sm font-medium text-red-700 md:max-w-xs md:text-right">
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
