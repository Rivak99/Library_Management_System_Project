import { useEffect, useState } from "react";
import PageShell from "../components/PageShell";
import BookCover from "../components/BookCover";
import SearchFilterBar from "../components/SearchFilterBar";
import LoanStatusBadge from "../components/LoanStatusBadge";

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

function formatDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = String(date.getFullYear());
  return `${day}-${month}-${year}`;
}

function getDueDateLabel(reqItem: BookRequestItem): string | null {
  const status = String(reqItem.status ?? "").toLowerCase();
  if (status === "pending") return null;

  if (reqItem.due_date) {
    return formatDate(reqItem.due_date);
  }

  if (reqItem.borrow_date && typeof reqItem.reading_days === "number") {
    const due = new Date(reqItem.borrow_date);
    if (!Number.isNaN(due.getTime())) {
      due.setDate(due.getDate() + reqItem.reading_days);
      return formatDate(due.toISOString());
    }
  }

  return null;
}

function getLoanId(reqItem: BookRequestItem): number | null {
  const id = Number(reqItem.loan_id ?? reqItem.id);
  return id > 0 ? id : null;
}

const STATUS_OPTIONS = [
  { value: "pending", label: "pending" },
  { value: "approved", label: "approved" },
  { value: "returned", label: "returned" },
  { value: "overdue", label: "overdue" },
];

export default function BooksRequests() {
  const [requests, setRequests] = useState<BookRequestItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submittingId, setSubmittingId] = useState<number | null>(null);
  const [returningId, setReturningId] = useState<number | null>(null);
  const [rowError, setRowError] = useState<{
    loanId: number;
    message: string;
  } | null>(null);

  async function loadBookRequests() {
    setErrorMsg("");
    try {
      const response = await fetch(`${API_BASE}/api/auth/books/BooksRequests`, {
        credentials: "include",
      });
      const data = await response.json().catch(() => ({}));

      if (response.status === 404) {
        setRequests([]);
        setErrorMsg(data.message || "No book requests found.");
        return;
      }

      if (!response.ok) {
        setErrorMsg(
          data.message ||
            `Failed to load book requests (status ${response.status}).`,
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
    loadBookRequests();

    const intervalId = setInterval(() => {
      loadBookRequests();
    }, 3000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  async function handleToggleApproval(reqItem: BookRequestItem) {
    const loanId = getLoanId(reqItem);
    if (!loanId || submittingId === loanId || returningId === loanId) return;

    const isApproved = String(reqItem.status).toLowerCase() === "approved";
    const endpoint = isApproved
      ? `${API_BASE}/api/auth/books/approve/cancel`
      : `${API_BASE}/api/auth/books/approve`;

    setRowError(null);
    setSubmittingId(loanId);

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ loanId }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setRowError({
          loanId,
          message:
            data.message ||
            (isApproved
              ? "Failed to cancel approval."
              : "Failed to approve request."),
        });
        return;
      }

      await loadBookRequests();
    } catch (err) {
      console.error("Error updating loan approval:", err);
      setRowError({
        loanId,
        message: "Unable to complete action right now. Please try again.",
      });
    } finally {
      setSubmittingId(null);
    }
  }

  async function handleReturnBook(reqItem: BookRequestItem) {
    const loanId = getLoanId(reqItem);
    if (!loanId || submittingId === loanId || returningId === loanId) return;

    setRowError(null);
    setReturningId(loanId);

    try {
      const res = await fetch(`${API_BASE}/api/auth/books/returnLoan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ loanId }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setRowError({
          loanId,
          message: data.message || "Failed to mark book as returned.",
        });
        return;
      }

      await loadBookRequests();
    } catch (err) {
      console.error("Error returning book:", err);
      setRowError({
        loanId,
        message: "Unable to return book right now. Please try again.",
      });
    } finally {
      setReturningId(null);
    }
  }

  const searchLower = searchTerm.trim().toLowerCase();
  const statusFilter = selectedStatus.trim().toLowerCase();

  const filteredRequests = requests.filter((reqItem) => {
    const matchesSearch =
      !searchLower ||
      String(reqItem.username ?? "")
        .toLowerCase()
        .includes(searchLower) ||
      String(reqItem.title ?? "")
        .toLowerCase()
        .includes(searchLower);

    const matchesStatus =
      !statusFilter ||
      String(reqItem.status ?? "").toLowerCase() === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <PageShell
      badge="Borrow Requests"
      title="Books Requests"
      description="Review loan requests from members and approve pending ones for pickup."
    >
      {!errorMsg && requests.length > 0 && (
        <SearchFilterBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search by username or book title..."
          selectedFilter={selectedStatus}
          onFilterChange={setSelectedStatus}
          filterAriaLabel="Filter by status"
          allOptionLabel="All Statuses"
          options={STATUS_OPTIONS}
          showClearButton
        />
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
            No requests match your search or status filter.
          </p>
        </div>
      )}

      {!errorMsg && filteredRequests.length > 0 && (
        <section
          aria-label="Books requests list"
          className="flex flex-col gap-4"
        >
          {filteredRequests.map((reqItem, index) => {
            const loanId = getLoanId(reqItem);
            const itemKey = loanId ?? index;
            const titleText = reqItem.title ?? `Book #${reqItem.book_id}`;
            const status = String(reqItem.status ?? "").toLowerCase();
            const isPending = status === "pending";
            const isApproved = status === "approved";
            const canReturn = status === "approved" || status === "overdue";
            const isSubmitting = loanId !== null && submittingId === loanId;
            const isReturning = loanId !== null && returningId === loanId;
            const isBusy = isSubmitting || isReturning;
            const itemError =
              loanId !== null && rowError?.loanId === loanId
                ? rowError.message
                : "";
            const dueDateLabel = getDueDateLabel(reqItem);

            return (
              <article
                key={itemKey}
                className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition duration-150 hover:border-slate-300 hover:shadow-sm sm:flex-row sm:items-center sm:p-5"
              >
                <div className="flex items-start gap-5 sm:items-center">
                  <BookCover cover={reqItem.cover} alt={titleText} />

                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      {reqItem.genre && (
                        <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                          {reqItem.genre}
                        </span>
                      )}
                      <LoanStatusBadge status={reqItem.status} />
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
                          {formatDate(
                            reqItem.request_date ?? reqItem.borrow_date,
                          )}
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
                          onClick={() => handleToggleApproval(reqItem)}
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
                          onClick={() => handleReturnBook(reqItem)}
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
    </PageShell>
  );
}
