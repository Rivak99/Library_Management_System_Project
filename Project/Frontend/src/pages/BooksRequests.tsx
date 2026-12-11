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

function getRequestDateLabel(reqItem: BookRequestItem): string {
  const raw = reqItem.request_date ?? reqItem.borrow_date;
  if (!raw) return "—";
  const parsed = parseDateSafe(raw);
  return parsed ? formatDdMmYyyy(parsed) : "—";
}

function getDueDateLabel(reqItem: BookRequestItem): string | null {
  const normalizedStatus = String(reqItem.status ?? "")
    .trim()
    .toLowerCase();

  if (normalizedStatus === "pending") {
    return null;
  }

  if (reqItem.due_date) {
    const parsed = parseDateSafe(reqItem.due_date);
    if (parsed) return formatDdMmYyyy(parsed);
  }

  if (reqItem.borrow_date && typeof reqItem.reading_days === "number") {
    const base = parseDateSafe(reqItem.borrow_date);
    if (base) {
      const due = new Date(base);
      due.setDate(due.getDate() + reqItem.reading_days);
      return formatDdMmYyyy(due);
    }
  }

  return null;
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

function getLoanId(reqItem: BookRequestItem): number | null {
  const rawId = reqItem.loan_id ?? reqItem.id;
  const numId = Number(rawId);
  return numId && !Number.isNaN(numId) && numId > 0 ? numId : null;
}

export default function BooksRequests() {
  const [requests, setRequests] = useState<BookRequestItem[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [submittingKey, setSubmittingKey] = useState<string | number | null>(
    null,
  );
  const [returningKey, setReturningKey] = useState<string | number | null>(
    null,
  );
  const [rowError, setRowError] = useState<{
    key: string | number;
    message: string;
  } | null>(null);

  function loadBookRequests(): void {
    setErrorMsg("");

    fetch(`${API_BASE}/api/auth/books/BooksRequests`, {
      credentials: "include",
    })
      .then((response) =>
        response
          .json()
          .catch(() => ({}))
          .then((data) => ({ response, data })),
      )
      .then(({ response, data }) => {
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
      })
      .catch((err) => {
        console.error("Error loading book requests:", err);
        setErrorMsg(
          "Unable to load book requests right now. Please try again.",
        );
      });
  }

  useEffect(() => {
    loadBookRequests();
  }, []);

  const handleToggleApproval = (
    reqItem: BookRequestItem,
    itemKey: string | number,
  ): void => {
    const loanId = getLoanId(reqItem);
    if (!loanId) {
      setRowError({ key: itemKey, message: "Missing loan ID." });
      return;
    }
    if (submittingKey === itemKey || returningKey === itemKey) return;

    const normalizedStatus = String(reqItem.status ?? "")
      .trim()
      .toLowerCase();
    const isApproved = normalizedStatus === "approved";
    const endpoint = isApproved
      ? `${API_BASE}/api/auth/books/approve/cancel`
      : `${API_BASE}/api/auth/books/approve`;

    setRowError(null);
    setSubmittingKey(itemKey);

    fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ loanId }),
    })
      .then((res) =>
        res
          .json()
          .catch(() => ({}))
          .then((data) => ({ ok: res.ok, data })),
      )
      .then(({ ok, data }) => {
        if (!ok) {
          setRowError({
            key: itemKey,
            message:
              data?.message ||
              (isApproved
                ? "Failed to cancel approval."
                : "Failed to approve request."),
          });
          return;
        }

        const updatedLoan = data?.loan;
        if (updatedLoan?.status) {
          setRequests((prev) =>
            prev.map((row, idx) => {
              const rowKey = row.loan_id ?? row.id ?? idx;
              if (rowKey !== itemKey) return row;
              const nextStatus = updatedLoan.status;
              const nextBorrowDate =
                nextStatus === "pending"
                  ? null
                  : updatedLoan.borrow_date !== undefined
                    ? updatedLoan.borrow_date
                    : row.borrow_date;
              const nextDueDate =
                nextStatus === "pending"
                  ? null
                  : updatedLoan.due_date !== undefined
                    ? updatedLoan.due_date
                    : row.due_date;

              return {
                ...row,
                status: nextStatus,
                borrow_date: nextBorrowDate,
                due_date: nextDueDate,
              };
            }),
          );
        } else {
          loadBookRequests();
        }
      })
      .catch((err) => {
        console.error("Error updating loan approval:", err);
        setRowError({
          key: itemKey,
          message: "Unable to complete action right now. Please try again.",
        });
      })
      .finally(() => {
        setSubmittingKey(null);
      });
  };

  const handleReturnBook = (
    reqItem: BookRequestItem,
    itemKey: string | number,
  ): void => {
    const loanId = getLoanId(reqItem);
    if (!loanId) {
      setRowError({ key: itemKey, message: "Missing loan ID." });
      return;
    }
    if (submittingKey === itemKey || returningKey === itemKey) return;

    setRowError(null);
    setReturningKey(itemKey);

    fetch(`${API_BASE}/api/auth/books/returnLoan`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ loanId }),
    })
      .then((res) =>
        res
          .json()
          .catch(() => ({}))
          .then((data) => ({ ok: res.ok, data })),
      )
      .then(({ ok, data }) => {
        if (!ok) {
          setRowError({
            key: itemKey,
            message: data?.message || "Failed to mark book as returned.",
          });
          return;
        }

        const updatedLoan = data?.loan;
        const updatedStatus = updatedLoan?.status ?? "returned";
        const updatedReturnDate = updatedLoan?.return_date ?? null;

        setRequests((prev) =>
          prev.map((row, idx) => {
            const rowKey = row.loan_id ?? row.id ?? idx;
            if (rowKey !== itemKey) return row;
            return {
              ...row,
              status: updatedStatus,
              return_date: updatedReturnDate ?? row.return_date,
            };
          }),
        );
      })
      .catch((err) => {
        console.error("Error returning book:", err);
        setRowError({
          key: itemKey,
          message: "Unable to return book right now. Please try again.",
        });
      })
      .finally(() => {
        setReturningKey(null);
      });
  };

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const normalizedStatusFilter = selectedStatus.trim().toLowerCase();

  const filteredRequests = requests.filter((reqItem) => {
    const username = String(reqItem.username ?? "").toLowerCase();
    const title = String(reqItem.title ?? "").toLowerCase();
    const matchesSearch =
      !normalizedSearch ||
      username.includes(normalizedSearch) ||
      title.includes(normalizedSearch);

    const itemStatus = String(reqItem.status ?? "")
      .trim()
      .toLowerCase();
    const matchesStatus =
      !normalizedStatusFilter || itemStatus === normalizedStatusFilter;

    return matchesSearch && matchesStatus;
  });

  const hasActiveFilters = Boolean(normalizedSearch || normalizedStatusFilter);

  return (
    <div className="flex min-h-screen text-slate-900">
      <section className="sbl-09">
        <Nav />
      </section>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 font-sans sm:px-8 sm:py-8">
        <header className="mb-7 border-b border-slate-200/80 pb-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-blue-700">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            Borrow Requests
          </div>
          <h1 className="mt-2.5 bg-gradient-to-r from-slate-900 via-slate-800 to-blue-700 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl">
            Books Requests
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">
            Review loan requests from members and approve pending ones for
            pickup.
          </p>
        </header>

        {!errorMsg && requests.length > 0 && (
          <section
            aria-label="Search and filter requests"
            className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-sm md:flex-row md:items-center md:justify-between"
          >
            <div className="relative flex-1">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by username or book title..."
                aria-label="Search by username or book title"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 pr-10 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md px-1.5 py-0.5 text-xs font-semibold text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                aria-label="Filter by status"
                className="h-11 min-w-[190px] cursor-pointer rounded-full border-2 border-indigo-200 bg-gradient-to-r from-indigo-50 to-sky-50 px-4 text-sm font-semibold text-indigo-900 shadow-xs transition hover:border-indigo-300 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15"
              >
                <option value="">All Statuses</option>
                <option value="pending">pending</option>
                <option value="approved">approved</option>
                <option value="returned">returned</option>
                <option value="overdue">overdue</option>
              </select>
            </div>
          </section>
        )}

        {errorMsg && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center">
            <p className="text-sm text-slate-500">{errorMsg}</p>
          </div>
        )}

        {!errorMsg && requests.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center">
            <p className="text-sm text-slate-500">
              There are no book requests right now.
            </p>
          </div>
        )}

        {!errorMsg && requests.length > 0 && filteredRequests.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center">
            <p className="text-sm text-slate-500">
              {hasActiveFilters
                ? "No requests match your search or status filter."
                : "There are no book requests right now."}
            </p>
          </div>
        )}

        {!errorMsg && filteredRequests.length > 0 && (
          <section
            aria-label="Books requests list"
            className="flex flex-col gap-4"
          >
            {filteredRequests.map((reqItem, index) => {
              const coverSrc = resolveCoverUrl(reqItem.cover);
              const itemKey = reqItem.loan_id ?? reqItem.id ?? index;
              const titleText = reqItem.title ?? `Book #${reqItem.book_id}`;
              const normalizedStatus = String(reqItem.status ?? "")
                .trim()
                .toLowerCase();
              const isPending = normalizedStatus === "pending";
              const isApproved = normalizedStatus === "approved";
              const isOverdue = normalizedStatus === "overdue";
              const canReturn = isApproved || isOverdue;
              const isSubmitting = submittingKey === itemKey;
              const isReturning = returningKey === itemKey;
              const isBusy = isSubmitting || isReturning;
              const itemError =
                rowError?.key === itemKey ? rowError.message : "";
              const dueDateLabel = getDueDateLabel(reqItem);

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
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClasses(reqItem.status)}`}
                        >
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
                        {dueDateLabel && (
                          <span className="font-semibold text-amber-700">
                            Due date:{" "}
                            <span className="rounded-md bg-amber-50 px-2 py-0.5 font-bold text-amber-800">
                              {dueDateLabel}
                            </span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {(isPending || canReturn) && (
                    <div className="flex w-full shrink-0 flex-col items-stretch sm:w-auto sm:items-end">
                      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                        {(isPending || isApproved) && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleToggleApproval(reqItem, itemKey)
                            }
                            className={`w-full cursor-pointer rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 sm:w-auto ${
                              isApproved
                                ? "bg-rose-600 hover:bg-rose-700"
                                : "bg-blue-600 hover:bg-blue-700"
                            }`}
                          >
                            {isSubmitting
                              ? "Saving..."
                              : isApproved
                                ? "Cancel Approval"
                                : "Approve"}
                          </button>
                        )}

                        {canReturn && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleReturnBook(reqItem, itemKey)}
                            className="w-full cursor-pointer rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 sm:w-auto"
                          >
                            {isReturning ? "Returning..." : "Return"}
                          </button>
                        )}
                      </div>

                      {itemError && (
                        <p className="mt-1.5 text-xs font-medium text-rose-600">
                          {itemError}
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}
