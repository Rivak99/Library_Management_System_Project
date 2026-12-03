import { useEffect, useState } from "react";
import Nav from "../components/Nav";

const API_BASE = "http://localhost:4000";

export interface BookItem {
  id: number;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  cover: string | null;
  total_copies: number;
  available_copies: number;
}

export interface GenreItem {
  id: number;
  type: string;
}

function resolveCoverUrl(cover?: string | null): string | undefined {
  if (!cover || !cover.trim()) return undefined;
  const trimmed = cover.trim().replace(/\\/g, "/");

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  const normalizedPath = trimmed.replace(/^\/+/, "");
  if (normalizedPath.startsWith("uploads/")) {
    return `${API_BASE}/${normalizedPath}`;
  }

  return `${API_BASE}/uploads/booksCover/${normalizedPath}`;
}

async function parseJsonSafe<T>(response: Response): Promise<T | null> {
  const rawText = await response.text();
  if (!rawText.trim()) {
    return null;
  }
  try {
    return JSON.parse(rawText) as T;
  } catch {
    console.error("Invalid JSON from server:", response.status, rawText);
    throw new Error(`Invalid JSON (status ${response.status})`);
  }
}

export default function UsersDashboard() {
  const [books, setBooks] = useState<BookItem[]>([]);
  const [genres, setGenres] = useState<GenreItem[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedGenre, setSelectedGenre] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  async function loadGenres(): Promise<void> {
    try {
      const response = await fetch(`${API_BASE}/api/auth/Genres`, {
        credentials: "include",
      });
      const data = await parseJsonSafe<GenreItem[]>(response);
      if (!response.ok || !Array.isArray(data)) {
        console.warn("Genres response issue:", response.status, data);
        return;
      }
      setGenres(data);
    } catch (err) {
      console.error("Failed to load genres:", err);
    }
  }

  async function loadBooks(): Promise<void> {
    setLoading(true);
    setErrorMsg("");

    try {
      const response = await fetch(`${API_BASE}/api/auth/Books`, {
        credentials: "include",
      });
      const data = await parseJsonSafe<BookItem[]>(response);

      if (response.status === 404) {
        setBooks([]);
        setErrorMsg("No books found in the catalog.");
        return;
      }

      if (!response.ok) {
        setErrorMsg(
          data && typeof data === "object" && "message" in data
            ? String((data as { message?: string }).message)
            : `Failed to load books (status ${response.status}).`,
        );
        return;
      }

      setBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error loading books:", err);
      setErrorMsg("Unable to load books right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadGenres();
    void loadBooks();
  }, []);

  async function handleRequestBook(book: BookItem): Promise<void> {
    // Borrow request logic will be added later
  }

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredBooks = books.filter((book) => {
    const matchesSearch =
      !normalizedSearch ||
      book.title.toLowerCase().includes(normalizedSearch) ||
      book.author.toLowerCase().includes(normalizedSearch);

    const matchesGenre = !selectedGenre || book.genre === selectedGenre;

    return matchesSearch && matchesGenre;
  });

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <aside className="sbl-09 shrink-0">
        <Nav />
      </aside>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 font-sans sm:px-8 sm:py-8">
        <header className="mb-7 border-b border-slate-200/80 pb-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-blue-700">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            Library Catalog
          </div>
          <h1 className="mt-2.5 bg-gradient-to-r from-slate-900 via-slate-800 to-blue-700 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl">
            Explore Books
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">
            Browse available titles, filter by genre, and request copies to
            borrow.
          </p>
        </header>

        <section
          aria-label="Book search and filters"
          className="mb-7 flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white/95 p-3.5 shadow-sm backdrop-blur-xs md:flex-row md:items-center md:justify-between"
        >
          <div className="relative flex-1">
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            >
              <path
                fillRule="evenodd"
                d="M9 3.5a5.5 5.5 0 1 0 3.473 9.766l3.68 3.68a.75.75 0 1 0 1.06-1.06l-3.68-3.68A5.5 5.5 0 0 0 9 3.5ZM5 9a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z"
                clipRule="evenodd"
              />
            </svg>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by title or author..."
              aria-label="Search by title or author"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-9 pl-10 text-sm text-slate-900 placeholder-slate-400 transition duration-150 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-xs font-semibold text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
              >
                ×
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              aria-label="Genre"
              className="h-11 min-w-[185px] cursor-pointer rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm font-medium text-slate-700 transition duration-150 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10"
            >
              <option value="">All Genres</option>
              {genres.map((g) => (
                <option key={g.id} value={g.type}>
                  {g.type}
                </option>
              ))}
            </select>
          </div>
        </section>

        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center">
            <p className="text-sm text-slate-500">Loading catalog...</p>
          </div>
        )}

        {!loading && errorMsg && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center">
            <p className="text-sm text-slate-500">{errorMsg}</p>
          </div>
        )}

        {!loading && !errorMsg && filteredBooks.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center">
            <p className="text-sm text-slate-500">
              No books match your current search or genre filter.
            </p>
          </div>
        )}

        {!loading && !errorMsg && filteredBooks.length > 0 && (
          <section aria-label="Books list" className="flex flex-col gap-4">
            {filteredBooks.map((book) => {
              const coverSrc = resolveCoverUrl(book.cover);
              const isAvailable = book.available_copies > 0;

              return (
                <article
                  key={book.id}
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
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isAvailable
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          Available quantity: {book.available_copies}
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

                  <div className="w-full shrink-0 sm:w-auto">
                    <button
                      type="button"
                      onClick={() => void handleRequestBook(book)}
                      disabled={!isAvailable}
                      className="w-full cursor-pointer rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 sm:w-auto"
                    >
                      Request Book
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
