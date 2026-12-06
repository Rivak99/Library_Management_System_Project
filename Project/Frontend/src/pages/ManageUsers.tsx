import { useState, useEffect } from "react";
import "../index.css";
import Nav from "../components/Nav";

const API_BASE = "http://localhost:4000/api/auth";

interface User {
  id: number;
  username: string;
  email: string;
  role: 0 | 1;
  account_status: "active" | "suspended";
  created_at?: Date;
}

function parseDateValue(date?: string | Date): Date | undefined {
  if (!date) return undefined;
  if (date instanceof Date) {
    return Number.isNaN(date.getTime()) ? undefined : date;
  }

  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim());
  if (dateOnlyMatch) {
    const [, year, month, day] = dateOnlyMatch;
    return new Date(Number(year), Number(month) - 1, Number(day));
  }

  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function formatDateDdMmYyyy(date?: Date): string {
  if (!date || Number.isNaN(date.getTime())) return "—";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = String(date.getFullYear());
  return `${day}-${month}-${year}`;
}

function validateUserFields(
  username: string,
  email: string,
  password: string,
): string | null {
  const trimmedUsername = username.trim();
  const trimmedEmail = email.trim();

  if (trimmedUsername.length < 3 || trimmedUsername.length > 20) {
    return "Username must be between 3 and 20 characters.";
  }
  if (trimmedEmail.length < 10 || trimmedEmail.length > 30) {
    return "Email must be between 10 and 30 characters.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return "Please enter a valid email address.";
  }
  if (password.length < 5 || password.length > 15) {
    return "Password must be between 5 and 15 characters.";
  }
  return null;
}

function normalizeUsers(data: unknown): User[] {
  if (!Array.isArray(data)) return [];
  return data.map((u: any) => ({
    id: Number(u.id),
    username: u.username ?? "",
    email: u.email ?? "",
    role: Number(u.role) === 0 ? 0 : 1,
    account_status: u.account_status === "suspended" ? "suspended" : "active",
    created_at: parseDateValue(u.created_at),
  }));
}

function Modal({
  title,
  onClose,
  children,
  maxWidthClass = "max-w-md",
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14233b]/55 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidthClass} rounded-2xl border border-[#dce3ed] bg-white p-6 shadow-xl`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 className="text-lg font-semibold text-[#2c4b7c]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#2c4b7c]"
          >
            <i className="fa fa-times" aria-hidden="true"></i>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function ManageUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "0" | "1">("all");

  // Add / Edit modal state
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<0 | 1>(1);
  const [accountStatus, setAccountStatus] = useState<"active" | "suspended">(
    "active",
  );
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Delete modal state
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const loadUsers = async () => {
    setLoading(true);
    setPageError("");
    try {
      const response = await fetch(`${API_BASE}/users`, {
        method: "GET",
        credentials: "include",
      });
      const data = await response.json().catch(() => null);

      if (response.status === 404) {
        setUsers([]);
        return;
      }
      if (!response.ok) {
        setPageError(data?.message || "Failed to load users.");
        return;
      }

      setUsers(normalizeUsers(data));
    } catch (err) {
      console.error("Error fetching users:", err);
      setPageError("Could not connect to server on port 4000.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const initFetch = async () => {
      setLoading(true);
      setPageError("");
      try {
        const response = await fetch(`${API_BASE}/users`, {
          method: "GET",
          credentials: "include",
        });
        const data = await response.json().catch(() => null);
        if (!active) return;

        if (response.status === 404) {
          setUsers([]);
          return;
        }
        if (!response.ok) {
          setPageError(data?.message || "Failed to load users.");
          return;
        }

        setUsers(normalizeUsers(data));
      } catch (err) {
        if (!active) return;
        console.error("Error fetching users:", err);
        setPageError("Could not connect to server on port 4000.");
      } finally {
        if (active) setLoading(false);
      }
    };

    initFetch();
    return () => {
      active = false;
    };
  }, []);

  const searchLower = searchQuery.trim().toLowerCase();
  const filteredUsers = users.filter((user) => {
    const matchesUsername = user.username.toLowerCase().includes(searchLower);
    const matchesRole =
      roleFilter === "all" ? true : user.role === Number(roleFilter);
    return matchesUsername && matchesRole;
  });

  const openAddModal = () => {
    setUsername("");
    setEmail("");
    setPassword("");
    setRole(1);
    setAccountStatus("active");
    setShowPassword(false);
    setEditingUserId(null);
    setFormError("");
    setFormMode("add");
  };

  const openEditModal = (user: User) => {
    setUsername(user.username);
    setEmail(user.email);
    setPassword("");
    setRole(user.role);
    setAccountStatus(user.account_status);
    setShowPassword(false);
    setEditingUserId(user.id);
    setFormError("");
    setFormMode("edit");
  };

  const closeFormModal = () => {
    if (submitting) return;
    setFormMode(null);
    setEditingUserId(null);
    setFormError("");
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formMode) return;

    const validationError = validateUserFields(username, email, password);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSubmitting(true);
    setFormError("");

    const isEdit = formMode === "edit";
    const endpoint = isEdit
      ? `${API_BASE}/users/updateUser`
      : `${API_BASE}/users/AddUser`;
    const payload = {
      ...(isEdit && editingUserId !== null ? { id: editingUserId } : {}),
      username: username.trim(),
      email: email.trim(),
      password,
      role,
      account_status: accountStatus,
    };

    try {
      const response = await fetch(endpoint, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setFormError(
          data?.message ||
            (isEdit ? "Failed to update user." : "Failed to add user."),
        );
        return;
      }

      setFormMode(null);
      setEditingUserId(null);
      await loadUsers();
    } catch (err) {
      console.error("Error saving user:", err);
      setFormError(
        isEdit
          ? "Network error while updating user."
          : "Network error while adding user.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;

    setDeleteSubmitting(true);
    setDeleteError("");

    try {
      const response = await fetch(`${API_BASE}/users/deleteUser`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id: userToDelete.id }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setDeleteError(data?.message || "Failed to delete user.");
        return;
      }

      setUsers((prev) => prev.filter((u) => u.id !== userToDelete.id));
      setUserToDelete(null);
    } catch (err) {
      console.error("Error deleting user:", err);
      setDeleteError("Network error while deleting user.");
    } finally {
      setDeleteSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f4f6f9] text-[#1e293b]">
      <section className="sbl-09">
        <Nav />
      </section>

      <main className="flex-1 px-5 py-7 md:px-9 md:py-9">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-[#dce3ed] pb-5 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#2c4b7c]">
                Manage Users
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Search members by username, add new accounts, update roles or
                account status, and remove accounts.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="rounded-full border border-[#dce3ed] bg-white px-4 py-1.5 font-medium text-[#2c4b7c] shadow-2xs">
                Total Users:{" "}
                <strong className="font-bold text-[#1e293b]">
                  {users.length}
                </strong>
              </span>

              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2c4b7c] px-4 py-2 text-sm font-medium text-white shadow-2xs transition hover:bg-[#223b62]"
              >
                <i className="fa fa-plus" aria-hidden="true"></i>
                Add User
              </button>
            </div>
          </div>

          {/* Page-level error */}
          {pageError && (
            <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <span>{pageError}</span>
              <button
                type="button"
                onClick={loadUsers}
                className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-medium text-white hover:bg-rose-700"
              >
                Retry
              </button>
            </div>
          )}

          {/* Search & Filter Toolbar */}
          <div className="flex flex-col gap-3 rounded-xl border border-[#dce3ed] bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <i
                className="fa fa-search pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#2c4b7c]/70"
                aria-hidden="true"
              ></i>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by username..."
                aria-label="Search by username"
                className="w-full rounded-lg border border-[#cbd5e1] bg-[#f8fafc] py-2 pr-9 pl-10 text-sm text-[#1e293b] placeholder-slate-400 transition focus:border-[#2c4b7c] focus:bg-white focus:ring-2 focus:ring-[#2c4b7c]/15 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-[#2c4b7c]"
                >
                  <i className="fa fa-times" aria-hidden="true"></i>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="roleFilter"
                className="text-xs font-semibold tracking-wider text-slate-500 uppercase"
              >
                Role
              </label>
              <select
                id="roleFilter"
                value={roleFilter}
                onChange={(e) =>
                  setRoleFilter(e.target.value as "all" | "0" | "1")
                }
                className="rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-sm font-medium text-[#1e293b] transition focus:border-[#2c4b7c] focus:ring-2 focus:ring-[#2c4b7c]/15 focus:outline-none"
              >
                <option value="all">All Roles</option>
                <option value="0">Admin</option>
                <option value="1">User</option>
              </select>
            </div>
          </div>

          {/* Users Table */}
          <div className="overflow-hidden rounded-xl border border-[#dce3ed] bg-white shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#dce3ed] bg-[#2c4b7c] text-xs font-semibold tracking-wider text-white uppercase">
                    <th className="px-5 py-3.5">ID</th>
                    <th className="px-5 py-3.5">Username</th>
                    <th className="px-5 py-3.5">Email</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Joined</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef2f6]">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-12 text-center text-sm text-slate-500"
                      >
                        Loading users...
                      </td>
                    </tr>
                  ) : filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => (
                      <tr
                        key={user.id}
                        className="transition hover:bg-[#f4f7fb]"
                      >
                        <td className="px-5 py-4 font-mono text-xs text-slate-500">
                          #{user.id}
                        </td>
                        <td className="px-5 py-4 font-semibold text-[#1e293b]">
                          {user.username}
                        </td>
                        <td className="px-5 py-4 text-slate-600">
                          {user.email}
                        </td>
                        <td className="px-5 py-4">
                          {user.role === 0 ? (
                            <span className="inline-flex items-center rounded-full bg-[#2c4b7c] px-2.5 py-0.5 text-xs font-medium text-white">
                              Admin
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-[#eef3f9] px-2.5 py-0.5 text-xs font-medium text-[#2c4b7c] ring-1 ring-[#2c4b7c]/20">
                              User
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          {user.account_status === "active" ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/20">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-600/20">
                              <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                              Suspended
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-slate-500">
                          {formatDateDdMmYyyy(user.created_at)}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(user)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2c4b7c] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#223b62]"
                            >
                              <i
                                className="fa fa-pencil"
                                aria-hidden="true"
                              ></i>
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError("");
                                setUserToDelete(user);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/70 px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-100"
                            >
                              <i className="fa fa-trash" aria-hidden="true"></i>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-12 text-center text-sm text-slate-500"
                      >
                        <i
                          className="fa fa-user-times mb-2 block text-2xl text-[#2c4b7c]/35"
                          aria-hidden="true"
                        ></i>
                        {searchQuery ? (
                          <>
                            No users found matching{" "}
                            <span className="font-semibold text-[#2c4b7c]">
                              &ldquo;{searchQuery}&rdquo;
                            </span>
                            .
                          </>
                        ) : (
                          "No users found."
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* Add / Edit User Modal */}
      {formMode && (
        <Modal
          title={
            formMode === "edit" ? `Edit User #${editingUserId}` : "Add New User"
          }
          onClose={closeFormModal}
        >
          {formError && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {formError}
            </div>
          )}

          <form onSubmit={handleSaveUser} className="mt-4 space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="userUsername"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Username
                </label>
                <span className="text-[11px] text-slate-400">3–20 chars</span>
              </div>
              <input
                id="userUsername"
                type="text"
                required
                minLength={3}
                maxLength={20}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#cbd5e1] px-3 py-2 text-sm text-[#1e293b] focus:border-[#2c4b7c] focus:ring-2 focus:ring-[#2c4b7c]/15 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="userEmail"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Email
                </label>
                <span className="text-[11px] text-slate-400">10–30 chars</span>
              </div>
              <input
                id="userEmail"
                type="email"
                required
                minLength={10}
                maxLength={30}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#cbd5e1] px-3 py-2 text-sm text-[#1e293b] focus:border-[#2c4b7c] focus:ring-2 focus:ring-[#2c4b7c]/15 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="userPassword"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Password
                </label>
                <span className="text-[11px] text-slate-400">5–15 chars</span>
              </div>
              <div className="relative mt-1">
                <input
                  id="userPassword"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={5}
                  maxLength={15}
                  placeholder={
                    formMode === "edit"
                      ? "Enter new or current password"
                      : undefined
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-[#cbd5e1] py-2 pr-10 pl-3 text-sm text-[#1e293b] focus:border-[#2c4b7c] focus:ring-2 focus:ring-[#2c4b7c]/15 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-[#2c4b7c]"
                >
                  <i
                    className={`fa ${showPassword ? "fa-eye-slash" : "fa-eye"}`}
                    aria-hidden="true"
                  ></i>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="userRole"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Role
                </label>
                <select
                  id="userRole"
                  value={role}
                  onChange={(e) => setRole(Number(e.target.value) as 0 | 1)}
                  className="mt-1 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-sm text-[#1e293b] focus:border-[#2c4b7c] focus:ring-2 focus:ring-[#2c4b7c]/15 focus:outline-none"
                >
                  <option value={1}>User</option>
                  <option value={0}>Admin</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="userStatus"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Status
                </label>
                <select
                  id="userStatus"
                  value={accountStatus}
                  onChange={(e) =>
                    setAccountStatus(e.target.value as "active" | "suspended")
                  }
                  className="mt-1 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-sm text-[#1e293b] focus:border-[#2c4b7c] focus:ring-2 focus:ring-[#2c4b7c]/15 focus:outline-none"
                >
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={closeFormModal}
                disabled={submitting}
                className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-[#2c4b7c] px-4 py-2 text-sm font-medium text-white hover:bg-[#223b62] disabled:opacity-60"
              >
                {submitting
                  ? formMode === "edit"
                    ? "Saving..."
                    : "Creating..."
                  : formMode === "edit"
                    ? "Save Changes"
                    : "Create User"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {userToDelete && (
        <Modal
          title="Delete User"
          maxWidthClass="max-w-sm"
          onClose={() => {
            if (deleteSubmitting) return;
            setUserToDelete(null);
            setDeleteError("");
          }}
        >
          <p className="mt-4 text-sm text-slate-600">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-[#1e293b]">
              {userToDelete.username}
            </span>{" "}
            (#{userToDelete.id})? This action cannot be undone.
          </p>

          {deleteError && (
            <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {deleteError}
            </div>
          )}

          <div className="mt-6 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (deleteSubmitting) return;
                setUserToDelete(null);
                setDeleteError("");
              }}
              disabled={deleteSubmitting}
              className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={deleteSubmitting}
              className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-60"
            >
              {deleteSubmitting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
