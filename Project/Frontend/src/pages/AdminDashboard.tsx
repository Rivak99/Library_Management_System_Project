import { useEffect, useState } from "react";
import Nav from "../components/Nav";

const API_BASE = "http://localhost:4000";
const BOOKS_API = `${API_BASE}/api/auth/books`;
const UNCATEGORIZED_LABEL = "not categorized";

export interface AdminBookItem {
  id: number;
  title: string;
  author: string;
  isbn?: string;
  genre: string;
  cover?: string | null;
  total_copies?: number;
  available_copies?: number;
  reading_days?: number;
}

export interface GenreItem {
  id: number;
  type: string;
}

function resolveCoverUrl(cover?: string | null): string | undefined {
  if (!cover || !cover.trim()) return undefined;
  const trimmed = cover.trim().replace(/\\/g, "/");
  const normalizedPath = trimmed.replace(/^\/+/, "");

  if (normalizedPath.startsWith("uploads/")) {
    return `${API_BASE}/${normalizedPath}`;
  }
  return `${API_BASE}/uploads/BookCover/${normalizedPath}`;
}

export default function AdminDashboard() {
  const [books, setBooks] = useState<AdminBookItem[]>([]);
  const [genres, setGenres] = useState<GenreItem[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedGenre, setSelectedGenre] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  // Genre management state
  const [newGenreType, setNewGenreType] = useState<string>("");
  const [managedGenreId, setManagedGenreId] = useState<string>("");
  const [editingGenreId, setEditingGenreId] = useState<number | null>(null);
  const [editingGenreType, setEditingGenreType] = useState<string>("");
  const [genreFeedback, setGenreFeedback] = useState<string>("");

  // Book modal / form UI state
  const [bookModalOpen, setBookModalOpen] = useState<boolean>(false);
  const [editingBook, setEditingBook] = useState<AdminBookItem | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [formError, setFormError] = useState<string>("");
  const [bookForm, setBookForm] = useState({
    title: "",
    author: "",
    isbn: "",
    genre: "",
    cover: "",
    total_copies: "1",
    available_copies: "1",
    reading_days: "14",
  });
  const [bookNotice, setBookNotice] = useState<string>("");

  async function loadBooks(): Promise<void> {
    setErrorMsg("");
    try {
      const response = await fetch(`${BOOKS_API}/Books`, {
        credentials: "include",
      });
      const data = (await response.json()) as
        | AdminBookItem[]
        | { message?: string };

      if (response.status === 404) {
        setBooks([]);
        setErrorMsg(
          !Array.isArray(data) && data?.message
            ? data.message
            : "No books found.",
        );
        return;
      }

      if (!response.ok) {
        setErrorMsg(
          !Array.isArray(data) && data?.message
            ? data.message
            : "Failed to load books.",
        );
        return;
      }

      setBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load books:", err);
      setErrorMsg("Unable to load books right now.");
    }
  }

  async function loadGenres(): Promise<void> {
    try {
      const response = await fetch(`${BOOKS_API}/Genres`, {
        credentials: "include",
      });
      const data = (await response.json()) as GenreItem[];
      if (!response.ok || !Array.isArray(data)) {
        return;
      }
      setGenres(data);
    } catch (err) {
      console.error("Failed to load genres:", err);
    }
  }

  useEffect(() => {
    void loadBooks();
    void loadGenres();
  }, []);

  function openAddBookModal(): void {
    setEditingBook(null);
    setCoverFile(null);
    setFormError("");
    setBookForm({
      title: "",
      author: "",
      isbn: "",
      genre: genres[0]?.type ?? "",
      cover: "",
      total_copies: "1",
      available_copies: "1",
      reading_days: "14",
    });
    setBookModalOpen(true);
  }

  function openEditBookModal(book: AdminBookItem): void {
    setEditingBook(book);
    setCoverFile(null);
    setFormError("");
    const total = book.total_copies ?? book.available_copies ?? 1;
    const available = book.available_copies ?? total;
    setBookForm({
      title: book.title ?? "",
      author: book.author ?? "",
      isbn: book.isbn ?? "",
      genre: book.genre ?? "",
      cover: book.cover ?? "",
      total_copies: String(total),
      available_copies: String(available),
      reading_days: String(book.reading_days ?? 14),
    });
    setBookModalOpen(true);
  }

  function handleTotalCopiesChange(nextValue: string): void {
    setFormError("");
    setBookForm((prev) => {
      const prevTotal = Number(prev.total_copies) || 0;
      const prevAvailable = Number(prev.available_copies) || 0;
      const parsedNext = Number(nextValue);

      if (nextValue === "" || Number.isNaN(parsedNext)) {
        return {
          ...prev,
          total_copies: nextValue,
        };
      }

      const delta = parsedNext - prevTotal;
      const nextAvailable = Math.max(0, prevAvailable + delta);

      return {
        ...prev,
        total_copies: nextValue,
        available_copies: String(nextAvailable),
      };
    });
  }

  async function handleBookFormSubmit(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    setFormError("");
    setBookNotice("");

    const normalizedTitle = bookForm.title.trim().toLowerCase();
    const normalizedAuthor = bookForm.author.trim().toLowerCase();
    const trimmedGenre = bookForm.genre.trim();

    if (!editingBook && !trimmedGenre) {
      setFormError("Genre cannot be empty (required field).");
      return;
    }

    const isDuplicateTitleAndAuthor = books.some((book) => {
      if (editingBook && book.id === editingBook.id) {
        return false;
      }
      const existingTitle = String(book.title ?? "")
        .trim()
        .toLowerCase();
      const existingAuthor = String(book.author ?? "")
        .trim()
        .toLowerCase();
      return (
        existingTitle === normalizedTitle && existingAuthor === normalizedAuthor
      );
    });

    if (isDuplicateTitleAndAuthor) {
      setFormError("A book with this title and author already exists.");
      return;
    }

    const totalCopies = Number(bookForm.total_copies);
    if (!totalCopies || totalCopies < 1) {
      setFormError("Total copies must be at least 1.");
      return;
    }

    const availableCopies = editingBook
      ? Number(bookForm.available_copies)
      : totalCopies;
    const readingDays = Number(bookForm.reading_days) || 14;

    if (availableCopies > totalCopies) {
      setFormError("Available copies cannot be greater than total copies.");
      return;
    }

    const formData = new FormData();
    if (editingBook) {
      formData.append("id", String(editingBook.id));
    }
    formData.append("title", bookForm.title.trim());
    formData.append("author", bookForm.author.trim());
    formData.append("isbn", bookForm.isbn.trim());
    formData.append("genre", trimmedGenre);
    formData.append("cover", bookForm.cover);
    formData.append("total_copies", String(totalCopies));
    formData.append("available_copies", String(availableCopies));
    formData.append("reading_days", String(readingDays));

    if (coverFile) {
      formData.append("cover", coverFile);
    }

    const endpoint = editingBook
      ? `${BOOKS_API}/UpdateBook`
      : `${BOOKS_API}/AddBook`;
    const method = editingBook ? "PUT" : "POST";

    try {
      const response = await fetch(endpoint, {
        method,
        credentials: "include",
        body: formData,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setFormError(
          data.message ||
            (editingBook ? "Failed to update book." : "Failed to add book."),
        );
        return;
      }

      setBookNotice(
        data.message ||
          (editingBook
            ? "Book updated successfully."
            : "Book added successfully."),
      );
      setBookModalOpen(false);
      setCoverFile(null);
      setFormError("");
      await loadBooks();
    } catch (err) {
      console.error("Save book error:", err);
      setFormError("Network error while saving book.");
    }
  }

  async function handleDeleteBookClick(book: AdminBookItem): Promise<void> {
    setBookNotice("");
    try {
      const response = await fetch(`${BOOKS_API}/DeleteBook`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id: book.id }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setBookNotice(data.message || "Failed to delete book.");
        return;
      }

      setBookNotice(data.message || "Book deleted successfully.");
      await loadBooks();
    } catch (err) {
      console.error("Delete book error:", err);
      setBookNotice("Network error while deleting book.");
    }
  }

  async function handleAddGenre(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    setGenreFeedback("");
    const trimmed = newGenreType.trim();
    if (!trimmed) return;

    try {
      const response = await fetch(`${BOOKS_API}/AddGenre`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ type: trimmed }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        setGenreFeedback(errData.message || "Could not add type.");
        return;
      }

      setNewGenreType("");
      setGenreFeedback("Type added.");
      await loadGenres();
    } catch (err) {
      console.error("Add genre error:", err);
      setGenreFeedback("Network error while adding type.");
    }
  }

  function startEditingGenre(genre: GenreItem): void {
    setEditingGenreId(genre.id);
    setEditingGenreType(genre.type);
    setGenreFeedback("");
  }

  async function handleSaveGenreEdit(id: number): Promise<void> {
    setGenreFeedback("");
    const trimmed = editingGenreType.trim();
    if (!trimmed) return;

    const oldType = genres.find((g) => g.id === id)?.type;

    try {
      const response = await fetch(`${BOOKS_API}/UpdateGenre`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id, type: trimmed }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        setGenreFeedback(errData.message || "Could not update type.");
        return;
      }

      if (oldType && oldType !== trimmed) {
        setBooks((prev) =>
          prev.map((book) =>
            book.genre === oldType ? { ...book, genre: trimmed } : book,
          ),
        );
        if (selectedGenre === oldType) {
          setSelectedGenre(trimmed);
        }
      }

      setEditingGenreId(null);
      setEditingGenreType("");
      setGenreFeedback("Type updated.");
      await loadGenres();
      await loadBooks();
    } catch (err) {
      console.error("Update genre error:", err);
      setGenreFeedback("Network error while updating type.");
    }
  }

  async function handleDeleteGenre(id: number): Promise<void> {
    setGenreFeedback("");
    const deletedType = genres.find((g) => g.id === id)?.type;

    try {
      const response = await fetch(`${BOOKS_API}/DeleteGenre`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        setGenreFeedback(errData.message || "Could not delete type.");
        return;
      }

      if (deletedType) {
        setBooks((prev) =>
          prev.map((book) =>
            book.genre === deletedType
              ? { ...book, genre: UNCATEGORIZED_LABEL }
              : book,
          ),
        );
        if (selectedGenre === deletedType) {
          setSelectedGenre("");
        }
      }

      if (managedGenreId === String(id)) {
        setManagedGenreId("");
      }
      if (editingGenreId === id) {
        setEditingGenreId(null);
        setEditingGenreType("");
      }

      setGenreFeedback("Type deleted.");
      await loadGenres();
      await loadBooks();
    } catch (err) {
      console.error("Delete genre error:", err);
      setGenreFeedback("Network error while deleting type.");
    }
  }

  const selectedManagedGenre =
    genres.find((g) => String(g.id) === managedGenreId) ?? null;

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredBooks = books.filter((book) => {
    const title = String(book.title ?? "").toLowerCase();
    const author = String(book.author ?? "").toLowerCase();
    const matchesSearch =
      !normalizedSearch ||
      title.includes(normalizedSearch) ||
      author.includes(normalizedSearch);

    const effectiveGenre = book.genre?.trim() || UNCATEGORIZED_LABEL;
    const matchesGenre = !selectedGenre || effectiveGenre === selectedGenre;

    return matchesSearch && matchesGenre;
  });

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <section className="sbl-09">
        <Nav />
      </section>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 font-sans sm:px-8 sm:py-8">
        <header className="mb-7 flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-blue-700">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              Admin Panel
            </div>
            <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Library Management
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Manage books, search by title or author, filter by type, and
              maintain book types.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-blue-200 bg-blue-50/80 px-4 py-2 text-sm font-semibold text-blue-800">
              Total Books: {books.length}
            </div>
            <button
              type="button"
              onClick={openAddBookModal}
              className="cursor-pointer rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              + Add Book
            </button>
          </div>
        </header>

        {bookNotice && (
          <div className="mb-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
            {bookNotice}
          </div>
        )}

        <section
          aria-label="Manage types"
          className="mb-7 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">Book Genres</h2>
            {genreFeedback && (
              <span className="text-xs font-medium text-blue-700">
                {genreFeedback}
              </span>
            )}
          </div>

          <form
            onSubmit={(e) => void handleAddGenre(e)}
            className="mb-4 flex flex-col gap-2.5 sm:flex-row"
          >
            <input
              type="text"
              value={newGenreType}
              onChange={(e) => setNewGenreType(e.target.value)}
              placeholder="New type name (e.g. Fiction, History)..."
              className="h-10 flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="h-10 cursor-pointer rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Add Type
            </button>
          </form>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <select
              value={managedGenreId}
              onChange={(e) => {
                setManagedGenreId(e.target.value);
                setEditingGenreId(null);
                setEditingGenreType("");
                setGenreFeedback("");
              }}
              aria-label="Select a genre to edit or delete"
              className="h-10 min-w-[220px] cursor-pointer rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm font-medium text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            >
              <option value="">Select a genre...</option>
              {genres.map((genre) => (
                <option key={genre.id} value={String(genre.id)}>
                  {genre.type}
                </option>
              ))}
            </select>

            {selectedManagedGenre &&
              editingGenreId !== selectedManagedGenre.id && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEditingGenre(selectedManagedGenre)}
                    className="h-10 cursor-pointer rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-blue-700 transition hover:bg-slate-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void handleDeleteGenre(selectedManagedGenre.id)
                    }
                    className="h-10 cursor-pointer rounded-xl border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                  >
                    Delete
                  </button>
                </div>
              )}

            {selectedManagedGenre &&
              editingGenreId === selectedManagedGenre.id && (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={editingGenreType}
                    onChange={(e) => setEditingGenreType(e.target.value)}
                    className="h-10 w-44 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      void handleSaveGenreEdit(selectedManagedGenre.id)
                    }
                    className="h-10 cursor-pointer rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingGenreId(null);
                      setEditingGenreType("");
                    }}
                    className="h-10 cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              )}
          </div>
        </section>

        <section
          aria-label="Search and filter books"
          className="mb-7 flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-sm md:flex-row md:items-center md:justify-between"
        >
          <div className="flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by title or author..."
              aria-label="Search by title or author"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          <select
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
            aria-label="Filter by type"
            className="h-11 min-w-[210px] cursor-pointer rounded-full border-2 border-indigo-200 bg-gradient-to-r from-indigo-50 to-sky-50 px-4 text-sm font-semibold text-indigo-900 shadow-xs transition hover:border-indigo-300 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15"
          >
            <option value="">All Types</option>
            {genres.map((g) => (
              <option key={g.id} value={g.type}>
                {g.type}
              </option>
            ))}
            <option value={UNCATEGORIZED_LABEL}>{UNCATEGORIZED_LABEL}</option>
          </select>
        </section>

        {/* Books list */}
        {errorMsg && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center">
            <p className="text-sm text-slate-500">{errorMsg}</p>
          </div>
        )}

        {!errorMsg && filteredBooks.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center">
            <p className="text-sm text-slate-500">
              No books match your search or type filter.
            </p>
          </div>
        )}

        {!errorMsg && filteredBooks.length > 0 && (
          <section aria-label="All books" className="flex flex-col gap-4">
            {filteredBooks.map((book) => {
              const coverSrc = resolveCoverUrl(book.cover);
              const displayGenre = book.genre?.trim() || UNCATEGORIZED_LABEL;
              const availableCount = Number(book.available_copies ?? 0);

              return (
                <article
                  key={book.id}
                  className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300 sm:flex-row sm:items-center sm:p-5"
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
                        <div className="flex h-full w-full items-center justify-center bg-slate-100 px-2 text-center text-xs font-semibold text-slate-400">
                          No Cover
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                          {displayGenre}
                        </span>
                        {availableCount > 0 ? (
                          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            Available copies: {availableCount}
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                            Out of stock
                          </span>
                        )}
                      </div>

                      <h2 className="truncate text-lg font-bold text-slate-900">
                        {book.title}
                      </h2>
                      <p className="mt-0.5 text-sm text-slate-600">
                        by {book.author}
                      </p>
                      {book.isbn && (
                        <p className="mt-1 text-xs text-slate-400">
                          ISBN: {book.isbn}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
                    <button
                      type="button"
                      onClick={() => openEditBookModal(book)}
                      className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteBookClick(book)}
                      className="cursor-pointer rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* Add / Edit Book Modal */}
        {bookModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
              <h2 className="text-lg font-bold text-slate-900">
                {editingBook ? "Edit Book" : "Add Book"}
              </h2>

              <form
                onSubmit={(e) => void handleBookFormSubmit(e)}
                className="mt-4 flex flex-col gap-3"
              >
                {formError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                    {formError}
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    value={bookForm.title}
                    onChange={(e) => {
                      setFormError("");
                      setBookForm((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }));
                    }}
                    placeholder="Book title"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Author
                  </label>
                  <input
                    type="text"
                    required
                    value={bookForm.author}
                    onChange={(e) => {
                      setFormError("");
                      setBookForm((prev) => ({
                        ...prev,
                        author: e.target.value,
                      }));
                    }}
                    placeholder="Author"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    ISBN
                  </label>
                  <input
                    type="text"
                    value={bookForm.isbn}
                    onChange={(e) => {
                      setFormError("");
                      setBookForm((prev) => ({
                        ...prev,
                        isbn: e.target.value,
                      }));
                    }}
                    placeholder="ISBN"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Genre{" "}
                    {!editingBook && <span className="text-red-600">*</span>}
                  </label>
                  <select
                    value={bookForm.genre}
                    onChange={(e) => {
                      setFormError("");
                      setBookForm((prev) => ({
                        ...prev,
                        genre: e.target.value,
                      }));
                    }}
                    className="h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm"
                  >
                    <option value="">Select type</option>
                    {genres.map((g) => (
                      <option key={g.id} value={g.type}>
                        {g.type}
                      </option>
                    ))}
                    <option value={UNCATEGORIZED_LABEL}>
                      {UNCATEGORIZED_LABEL}
                    </option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Total Copies
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={bookForm.total_copies}
                      onChange={(e) => handleTotalCopiesChange(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Reading Days
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={bookForm.reading_days}
                      onChange={(e) => {
                        setFormError("");
                        setBookForm((prev) => ({
                          ...prev,
                          reading_days: e.target.value,
                        }));
                      }}
                      className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Cover Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      setFormError("");
                      setCoverFile(e.target.files?.[0] ?? null);
                    }}
                    className="block w-full text-xs text-slate-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
                  />
                </div>

                <div className="mt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBookModalOpen(false);
                      setCoverFile(null);
                      setFormError("");
                    }}
                    className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    {editingBook ? "Save Changes" : "Create Book"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
