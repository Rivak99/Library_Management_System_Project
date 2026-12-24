import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import PageShell from "../components/PageShell";
import BookCover from "../components/BookCover";
import SearchFilterBar from "../components/SearchFilterBar";
import type { AppDispatch } from "../store/store";
import { bookAdded } from "../store/booksSlice";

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

export default function AdminDashboard() {
  const dispatch = useDispatch<AppDispatch>();

  const [books, setBooks] = useState<AdminBookItem[]>([]);
  const [genres, setGenres] = useState<GenreItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Genre management state
  const [newGenreType, setNewGenreType] = useState("");
  const [managedGenreId, setManagedGenreId] = useState("");
  const [editingGenreId, setEditingGenreId] = useState<number | null>(null);
  const [editingGenreType, setEditingGenreType] = useState("");
  const [genreFeedback, setGenreFeedback] = useState("");

  // Book modal / form state
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<AdminBookItem | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [formError, setFormError] = useState("");
  const [bookNotice, setBookNotice] = useState("");
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [isbn, setIsbn] = useState("");
  const [genre, setGenre] = useState("");
  const [cover, setCover] = useState("");
  const [totalCopies, setTotalCopies] = useState("1");
  const [availableCopies, setAvailableCopies] = useState("1");
  const [readingDays, setReadingDays] = useState("14");

  async function loadBooks() {
    setErrorMsg("");
    try {
      const response = await fetch(`${BOOKS_API}/Books`, {
        credentials: "include",
      });
      const data = await response.json().catch(() => ({}));

      if (response.status === 404) {
        setBooks([]);
        setErrorMsg(data.message || "No books found.");
        return;
      }

      if (!response.ok) {
        setErrorMsg(data.message || "Failed to load books.");
        return;
      }

      setBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load books:", err);
      setErrorMsg("Unable to load books right now.");
    }
  }

  async function loadGenres() {
    try {
      const response = await fetch(`${BOOKS_API}/Genres`, {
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

  useEffect(() => {
    loadBooks();
    loadGenres();
  }, []);

  function openAddBookModal() {
    setEditingBook(null);
    setCoverFile(null);
    setFormError("");
    setTitle("");
    setAuthor("");
    setIsbn("");
    setGenre(genres[0]?.type ?? "");
    setCover("");
    setTotalCopies("1");
    setAvailableCopies("1");
    setReadingDays("14");
    setBookModalOpen(true);
  }

  function openEditBookModal(book: AdminBookItem) {
    const total = book.total_copies ?? book.available_copies ?? 1;
    const available = book.available_copies ?? total;

    setEditingBook(book);
    setCoverFile(null);
    setFormError("");
    setTitle(book.title ?? "");
    setAuthor(book.author ?? "");
    setIsbn(book.isbn ?? "");
    setGenre(book.genre ?? "");
    setCover(book.cover ?? "");
    setTotalCopies(String(total));
    setAvailableCopies(String(available));
    setReadingDays(String(book.reading_days ?? 14));
    setBookModalOpen(true);
  }

  function closeBookModal() {
    setBookModalOpen(false);
    setCoverFile(null);
    setFormError("");
  }

  function handleTotalCopiesChange(nextValue: string) {
    setFormError("");
    const prevTotal = Number(totalCopies) || 0;
    const prevAvailable = Number(availableCopies) || 0;
    const parsedNext = Number(nextValue);

    setTotalCopies(nextValue);

    if (nextValue !== "" && !Number.isNaN(parsedNext)) {
      const nextAvailable = Math.max(
        0,
        prevAvailable + (parsedNext - prevTotal),
      );
      setAvailableCopies(String(nextAvailable));
    }
  }

  async function handleBookFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setBookNotice("");

    if (!genre) {
      setFormError("Genre is required.");
      return;
    }

    const isDuplicate = books.some((item) => {
      if (editingBook && item.id === editingBook.id) return false;
      return (
        item.title.toLowerCase() === title.toLowerCase() &&
        item.author.toLowerCase() === author.toLowerCase()
      );
    });

    if (isDuplicate) {
      setFormError("A book with this title and author already exists.");
      return;
    }

    const parsedTotal = Number(totalCopies);
    if (!parsedTotal || parsedTotal < 1) {
      setFormError("Total copies must be at least 1.");
      return;
    }

    const parsedAvailable = editingBook ? Number(availableCopies) : parsedTotal;
    if (parsedAvailable > parsedTotal) {
      setFormError("Available copies cannot be greater than total copies.");
      return;
    }

    const parsedReadingDays = Number(readingDays) || 14;

    const formData = new FormData();
    if (editingBook) {
      formData.append("id", String(editingBook.id));
    }
    formData.append("title", title);
    formData.append("author", author);
    formData.append("isbn", isbn);
    formData.append("genre", genre);
    formData.append("cover", cover);
    formData.append("total_copies", String(parsedTotal));
    formData.append("available_copies", String(parsedAvailable));
    formData.append("reading_days", String(parsedReadingDays));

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

      if (!editingBook) {
        const createdBook: AdminBookItem = data.book ?? {
          id: Number(data.id ?? data.insertId ?? Date.now()),
          title,
          author,
          isbn,
          genre,
          cover: data.cover ?? (cover || null),
          total_copies: parsedTotal,
          available_copies: parsedAvailable,
          reading_days: parsedReadingDays,
        };
        dispatch(bookAdded(createdBook));
      }

      setBookNotice(
        data.message ||
          (editingBook
            ? "Book updated successfully."
            : "Book added successfully."),
      );
      closeBookModal();
      await loadBooks();
    } catch (err) {
      console.error("Save book error:", err);
      setFormError("Network error while saving book.");
    }
  }

  async function handleDeleteBook(book: AdminBookItem) {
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

  async function handleAddGenre(e: React.FormEvent) {
    e.preventDefault();
    setGenreFeedback("");

    const trimmed = newGenreType.trim();
    if (!trimmed) {
      setGenreFeedback("Type is required.");
      return;
    }

    try {
      const response = await fetch(`${BOOKS_API}/AddGenre`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ type: trimmed }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setGenreFeedback(data.message || "Could not add type.");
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

  async function handleSaveGenreEdit(id: number) {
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
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setGenreFeedback(data.message || "Could not update type.");
        return;
      }

      if (selectedGenre === oldType) {
        setSelectedGenre(trimmed);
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

  async function handleDeleteGenre(id: number) {
    setGenreFeedback("");
    const deletedType = genres.find((g) => g.id === id)?.type;

    try {
      const response = await fetch(`${BOOKS_API}/DeleteGenre`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setGenreFeedback(data.message || "Could not delete type.");
        return;
      }

      if (selectedGenre === deletedType) {
        setSelectedGenre("");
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

  const searchLower = searchTerm.trim().toLowerCase();
  const filteredBooks = books.filter((book) => {
    const matchesSearch =
      !searchLower ||
      book.title.toLowerCase().includes(searchLower) ||
      book.author.toLowerCase().includes(searchLower);

    const effectiveGenre = book.genre?.trim() || UNCATEGORIZED_LABEL;
    const matchesGenre = !selectedGenre || effectiveGenre === selectedGenre;

    return matchesSearch && matchesGenre;
  });

  const genreOptions = [
    ...genres.map((item) => ({ value: item.type, label: item.type })),
    { value: UNCATEGORIZED_LABEL, label: UNCATEGORIZED_LABEL },
  ];

  const headerActions = (
    <>
      <div className="rounded-xl border border-blue-200 bg-blue-50/80 px-4 py-2 text-sm font-semibold text-blue">
        Total Books : {books.length}
      </div>
      <button
        type="button"
        onClick={openAddBookModal}
        className="cursor-pointer rounded-xl bg-blue px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue"
      >
        + Add Book
      </button>
    </>
  );

  return (
    <PageShell
      badge="Admin Panel"
      title="Library Dashboard"
      description="Manage books, search by title or author, filter by type, and maintain book types."
    >
      <div className="mb-3 flex flex-wrap justify-end gap-3">
        {headerActions}
      </div>
      {bookNotice && (
        <div className="mb-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue">
          {bookNotice}
        </div>
      )}
      <section
        aria-label="Manage types"
        className="mb-7 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-blue">Book Genres</h2>
          {genreFeedback && (
            <span className="text-xs font-medium text-blue">
              {genreFeedback}
            </span>
          )}
        </div>

        <form
          onSubmit={handleAddGenre}
          className="mb-4 flex flex-col gap-2.5 sm:flex-row"
        >
          <input
            type="text"
            value={newGenreType}
            onChange={(e) => {
              setNewGenreType(e.target.value);
              if (genreFeedback) setGenreFeedback("");
            }}
            placeholder="New genre name"
            className="h-10 flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-blue focus:border-blue-800 focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="h-10 cursor-pointer rounded-xl bg-blue px-4 text-sm font-semibold text-white transition hover:bg-blue"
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
            className="h-10 min-w-55 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm font-medium text-blue focus:border-blue focus:bg-white focus:outline-none"
          >
            <option value="">Select a genre</option>
            {genres.map((item) => (
              <option key={item.id} value={String(item.id)}>
                {item.type}
              </option>
            ))}
          </select>

          {selectedManagedGenre &&
            editingGenreId !== selectedManagedGenre.id && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingGenreId(selectedManagedGenre.id);
                    setEditingGenreType(selectedManagedGenre.type);
                    setGenreFeedback("");
                  }}
                  className="h-10 cursor-pointer rounded-xl border border-slate-300 bg-blue px-4 text-sm font-semibold text-white transition hover:bg-blue-900"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteGenre(selectedManagedGenre.id)}
                  className="h-10 cursor-pointer rounded-xl border border-red-700 bg-red-800 px-4 text-sm font-semibold text-red-100 transition hover:bg-red-100 hover:text-red-800"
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
                  className="h-10 w-44 rounded-xl border border-slate-300 bg-white px-3 text-sm text-blue focus:border-blue focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleSaveGenreEdit(selectedManagedGenre.id)}
                  className="h-10 cursor-pointer rounded-xl bg-blue px-4 text-sm font-semibold text-white transition hover:bg-blue"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingGenreId(null);
                    setEditingGenreType("");
                  }}
                  className="h-10 cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-blue transition hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            )}
        </div>
      </section>

      <SearchFilterBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search by title or author..."
        selectedFilter={selectedGenre}
        onFilterChange={setSelectedGenre}
        filterAriaLabel="Filter by type"
        allOptionLabel="All Types"
        options={genreOptions}
      />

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
            const displayGenre = book.genre?.trim() || UNCATEGORIZED_LABEL;
            const availableCount = Number(book.available_copies ?? 0);

            return (
              <article
                key={book.id}
                className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300 sm:flex-row sm:items-center sm:p-5"
              >
                <div className="flex items-start gap-5 sm:items-center">
                  <BookCover
                    cover={book.cover}
                    alt={book.title}
                    folder="BookCover"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue">
                        {displayGenre}
                      </span>
                      {availableCount > 0 ? (
                        <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">
                          Quantity : {availableCount}
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-red-50 px-3 py-1 text-sm font-semibold text-red-700">
                          Out of stock
                        </span>
                      )}
                    </div>

                    <h2 className="truncate text-lg font-bold text-blue sm:text-xl">
                      {book.title}
                    </h2>
                    <p className="mt-1 text-base text-slate-600">
                      by {book.author}
                    </p>
                    {book.isbn && (
                      <p className="mt-1 text-sm text-slate-500">
                        ISBN: {book.isbn}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
                  <button
                    type="button"
                    onClick={() => openEditBookModal(book)}
                    className="cursor-pointer rounded-xl border border-slate-300 bg-blue px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-900"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteBook(book)}
                    className="cursor-pointer rounded-xl border border-red-800 bg-red-800 px-4 py-2 text-sm font-semibold text-red-100 transition hover:bg-red-100 hover:text-red-800"
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {bookModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-blue">
              {editingBook ? "Edit Book" : "Add Book"}
            </h2>

            <form
              onSubmit={handleBookFormSubmit}
              className="mt-4 flex flex-col gap-3"
            >
              {formError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-800">
                  {formError}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-blue">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => {
                    setFormError("");
                    setTitle(e.target.value);
                  }}
                  placeholder="Book title"
                  className="h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-blue">
                  Author
                </label>
                <input
                  type="text"
                  required
                  value={author}
                  onChange={(e) => {
                    setFormError("");
                    setAuthor(e.target.value);
                  }}
                  placeholder="Author"
                  className="h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-blue">
                  ISBN
                </label>
                <input
                  type="text"
                  value={isbn}
                  onChange={(e) => {
                    setFormError("");
                    setIsbn(e.target.value);
                  }}
                  placeholder="ISBN"
                  className="h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-blue">
                  Genre <span className="text-red-800">*</span>
                </label>
                <select
                  value={genre}
                  onChange={(e) => {
                    setFormError("");
                    setGenre(e.target.value);
                  }}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm"
                >
                  <option value="">Select type</option>
                  {genres.map((item) => (
                    <option key={item.id} value={item.type}>
                      {item.type}
                    </option>
                  ))}
                  <option value={UNCATEGORIZED_LABEL}>
                    {UNCATEGORIZED_LABEL}
                  </option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-blue">
                    Total Copies
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={totalCopies}
                    onChange={(e) => handleTotalCopiesChange(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-blue">
                    Reading Days
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={readingDays}
                    onChange={(e) => {
                      setFormError("");
                      setReadingDays(e.target.value);
                    }}
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-blue">
                  Cover Image
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    setFormError("");
                    setCoverFile(e.target.files?.[0] ?? null);
                  }}
                  className="block w-full text-xs text-blue file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>

              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeBookModal}
                  className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-blue"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue"
                >
                  {editingBook ? "Save changes" : "Create book"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageShell>
  );
}
