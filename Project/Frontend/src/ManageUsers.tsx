import { useState, useMemo, useEffect, useCallback } from "react";
import "./index.css";
import Nav from "../components/Nav";

const API_BASE = "http://localhost:4000/api/auth";

interface User {
  id: number;
  username: string;
  email: string;
  role: 0 | 1; // 0 = Admin, 1 = Member
  account_status: "active" | "suspended";
  created_at?: string;
}

function formatDateDdMmYyyy(rawDate?: string): string {
  if (!rawDate) return "—";

  // Match ISO/date strings like "2026-10-03" or "2026-10-03T12:30:00.000Z"
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(rawDate.trim());
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    return `${day}-${month}-${year}`;
  }

  const parsed = new Date(rawDate);
  if (!Number.isNaN(parsed.getTime())) {
    const day = String(parsed.getDate()).padStart(2, "0");
    const month = String(parsed.getMonth() + 1).padStart(2, "0");
    const year = String(parsed.getFullYear());
    return `${day}-${month}-${year}`;
  }

  return "—";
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

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(trimmedEmail)) {
    return "Please enter a valid email address.";
  }

  if (password.length < 5 || password.length > 15) {
    return "Password must be between 5 and 15 characters.";
  }

  return null;
}

export default function ManageUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "0" | "1">("all");

  // Add User modal state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addUsername, setAddUsername] = useState("");
  const [addEmail, setAddEmail] = useState("");
  const [addPassword, setAddPassword] = useState("");
  const [showAddPassword, setShowAddPassword] = useState(false);
  const [addRole, setAddRole] = useState<0 | 1>(1);
  const [addStatus, setAddStatus] = useState<"active" | "suspended">("active");
  const [addError, setAddError] = useState("");
  const [addSubmitting, setAddSubmitting] = useState(false);

  // Edit modal state
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editUsername, setEditUsername] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [editRole, setEditRole] = useState<0 | 1>(1);
  const [editStatus, setEditStatus] = useState<"active" | "suspended">(
    "active",
  );
  const [editError, setEditError] = useState("");
  const [editSubmitting, setEditSubmitting] = useState(false);

  // Delete confirmation modal state
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const fetchUsers = useCallback(async () => {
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

      const normalized: User[] = Array.isArray(data)
        ? data.map((u: any) => ({
            id: Number(u.id),
            username: u.username ?? "",
            email: u.email ?? "",
            role: Number(u.role) === 0 ? 0 : 1,
            account_status:
              u.account_status === "suspended" ? "suspended" : "active",
            created_at: formatDateDdMmYyyy(u.created_at),
          }))
        : [];

      setUsers(normalized);
    } catch (err) {
      console.error("Error fetching users:", err);
      setPageError("Could not connect to server on port 4000.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesUsername = user.username
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase());
      const matchesRole =
        roleFilter === "all" ? true : user.role === Number(roleFilter);
      return matchesUsername && matchesRole;
    });
  }, [users, searchQuery, roleFilter]);

  // --- Add User Handlers ---
  const openAddModal = () => {
    setAddUsername("");
    setAddEmail("");
    setAddPassword("");
    setShowAddPassword(false);
    setAddRole(1);
    setAddStatus("active");
    setAddError("");
    setIsAddOpen(true);
  };

  const closeAddModal = () => {
    if (addSubmitting) return;
    setIsAddOpen(false);
    setShowAddPassword(false);
    setAddError("");
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateUserFields(
      addUsername,
      addEmail,
      addPassword,
    );
    if (validationError) {
      setAddError(validationError);
      return;
    }

    setAddSubmitting(true);
    setAddError("");

    try {
      const response = await fetch(`${API_BASE}/users/AddUser`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          username: addUsername.trim(),
          email: addEmail.trim(),
          password: addPassword,
          role: addRole,
          account_status: addStatus,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setAddError(data?.message || "Failed to add user.");
        return;
      }

      setIsAddOpen(false);
      setShowAddPassword(false);
      await fetchUsers();
    } catch (err) {
      console.error("Error adding user:", err);
      setAddError("Network error while adding user.");
    } finally {
      setAddSubmitting(false);
    }
  };

  // --- Edit User Handlers ---
  const openEditModal = (user: User) => {
    setEditingUser(user);
    setEditUsername(user.username);
    setEditEmail(user.email);
    setEditPassword("");
    setShowEditPassword(false);
    setEditRole(user.role);
    setEditStatus(user.account_status);
    setEditError("");
  };

  const closeEditModal = () => {
    if (editSubmitting) return;
    setEditingUser(null);
    setShowEditPassword(false);
    setEditError("");
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    const validationError = validateUserFields(
      editUsername,
      editEmail,
      editPassword,
    );
    if (validationError) {
      setEditError(validationError);
      return;
    }

    setEditSubmitting(true);
    setEditError("");

    try {
      const response = await fetch(`${API_BASE}/users/updateUser`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          id: editingUser.id,
          username: editUsername.trim(),
          email: editEmail.trim(),
          password: editPassword,
          role: editRole,
          account_status: editStatus,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setEditError(data?.message || "Failed to update user.");
        return;
      }

      setEditingUser(null);
      setShowEditPassword(false);
      await fetchUsers();
    } catch (err) {
      console.error("Error updating user:", err);
      setEditError("Network error while updating user.");
    } finally {
      setEditSubmitting(false);
    }
  };

  // --- Delete User Handler ---
  const handleConfirmDelete = async () => {
    if (!userToDelete) return;

    setDeleteSubmitting(true);
    setDeleteError("");

    try {
      const response = await fetch(`${API_BASE}/users/deleteUser`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          id: userToDelete.id,
        }),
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

          {/* Page-level error alert */}
          {pageError && (
            <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <span>{pageError}</span>
              <button
                type="button"
                onClick={fetchUsers}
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
                className="text-xs font-semibold uppercase tracking-wider text-slate-500"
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
                <option value="0">Admin (0)</option>
                <option value="1">User (1)</option>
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
                          {user.created_at || "—"}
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

      {/* Add User Modal */}
      {isAddOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14233b]/55 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-user-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#dce3ed] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2
                id="add-user-title"
                className="text-lg font-semibold text-[#2c4b7c]"
              >
                Add New User
              </h2>
              <button
                type="button"
                onClick={closeAddModal}
                aria-label="Close add modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#2c4b7c]"
              >
                <i className="fa fa-times" aria-hidden="true"></i>
              </button>
            </div>

            {addError && (
              <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {addError}
              </div>
            )}

            <form onSubmit={handleAddUser} className="mt-4 space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="addUsername"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Username
                  </label>
                  <span className="text-[11px] text-slate-400">3–20 chars</span>
                </div>
                <input
                  id="addUsername"
                  type="text"
                  required
                  minLength={3}
                  maxLength={20}
                  value={addUsername}
                  onChange={(e) => setAddUsername(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#cbd5e1] px-3 py-2 text-sm text-[#1e293b] focus:border-[#2c4b7c] focus:ring-2 focus:ring-[#2c4b7c]/15 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="addEmail"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Email
                  </label>
                  <span className="text-[11px] text-slate-400">
                    10–30 chars
                  </span>
                </div>
                <input
                  id="addEmail"
                  type="email"
                  required
                  minLength={10}
                  maxLength={30}
                  value={addEmail}
                  onChange={(e) => setAddEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#cbd5e1] px-3 py-2 text-sm text-[#1e293b] focus:border-[#2c4b7c] focus:ring-2 focus:ring-[#2c4b7c]/15 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="addPassword"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Password
                  </label>
                  <span className="text-[11px] text-slate-400">5–15 chars</span>
                </div>
                <div className="relative mt-1">
                  <input
                    id="addPassword"
                    type={showAddPassword ? "text" : "password"}
                    required
                    minLength={5}
                    maxLength={15}
                    value={addPassword}
                    onChange={(e) => setAddPassword(e.target.value)}
                    className="w-full rounded-lg border border-[#cbd5e1] py-2 pr-10 pl-3 text-sm text-[#1e293b] focus:border-[#2c4b7c] focus:ring-2 focus:ring-[#2c4b7c]/15 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAddPassword((prev) => !prev)}
                    aria-label={
                      showAddPassword ? "Hide password" : "Show password"
                    }
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-[#2c4b7c]"
                  >
                    <i
                      className={`fa ${showAddPassword ? "fa-eye-slash" : "fa-eye"}`}
                      aria-hidden="true"
                    ></i>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="addRole"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Role
                  </label>
                  <select
                    id="addRole"
                    value={addRole}
                    onChange={(e) =>
                      setAddRole(Number(e.target.value) as 0 | 1)
                    }
                    className="mt-1 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-sm text-[#1e293b] focus:border-[#2c4b7c] focus:ring-2 focus:ring-[#2c4b7c]/15 focus:outline-none"
                  >
                    <option value={1}>User (1)</option>
                    <option value={0}>Admin (0)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="addStatus"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Status
                  </label>
                  <select
                    id="addStatus"
                    value={addStatus}
                    onChange={(e) =>
                      setAddStatus(e.target.value as "active" | "suspended")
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
                  onClick={closeAddModal}
                  disabled={addSubmitting}
                  className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addSubmitting}
                  className="rounded-lg bg-[#2c4b7c] px-4 py-2 text-sm font-medium text-white hover:bg-[#223b62] disabled:opacity-60"
                >
                  {addSubmitting ? "Creating..." : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14233b]/55 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-user-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#dce3ed] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2
                id="edit-user-title"
                className="text-lg font-semibold text-[#2c4b7c]"
              >
                Edit User #{editingUser.id}
              </h2>
              <button
                type="button"
                onClick={closeEditModal}
                aria-label="Close edit modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#2c4b7c]"
              >
                <i className="fa fa-times" aria-hidden="true"></i>
              </button>
            </div>

            {editError && (
              <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {editError}
              </div>
            )}

            <form onSubmit={handleUpdateUser} className="mt-4 space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="editUsername"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Username
                  </label>
                  <span className="text-[11px] text-slate-400">3–20 chars</span>
                </div>
                <input
                  id="editUsername"
                  type="text"
                  required
                  minLength={3}
                  maxLength={20}
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#cbd5e1] px-3 py-2 text-sm text-[#1e293b] focus:border-[#2c4b7c] focus:ring-2 focus:ring-[#2c4b7c]/15 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="editEmail"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Email
                  </label>
                  <span className="text-[11px] text-slate-400">
                    10–30 chars
                  </span>
                </div>
                <input
                  id="editEmail"
                  type="email"
                  required
                  minLength={10}
                  maxLength={30}
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#cbd5e1] px-3 py-2 text-sm text-[#1e293b] focus:border-[#2c4b7c] focus:ring-2 focus:ring-[#2c4b7c]/15 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="editPassword"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Password
                  </label>
                  <span className="text-[11px] text-slate-400">5–15 chars</span>
                </div>
                <div className="relative mt-1">
                  <input
                    id="editPassword"
                    type={showEditPassword ? "text" : "password"}
                    required
                    minLength={5}
                    maxLength={15}
                    placeholder="Enter new or current password"
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                    className="w-full rounded-lg border border-[#cbd5e1] py-2 pr-10 pl-3 text-sm text-[#1e293b] focus:border-[#2c4b7c] focus:ring-2 focus:ring-[#2c4b7c]/15 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditPassword((prev) => !prev)}
                    aria-label={
                      showEditPassword ? "Hide password" : "Show password"
                    }
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-[#2c4b7c]"
                  >
                    <i
                      className={`fa ${showEditPassword ? "fa-eye-slash" : "fa-eye"}`}
                      aria-hidden="true"
                    ></i>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="editRole"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Role
                  </label>
                  <select
                    id="editRole"
                    value={editRole}
                    onChange={(e) =>
                      setEditRole(Number(e.target.value) as 0 | 1)
                    }
                    className="mt-1 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-sm text-[#1e293b] focus:border-[#2c4b7c] focus:ring-2 focus:ring-[#2c4b7c]/15 focus:outline-none"
                  >
                    <option value={1}>User (1)</option>
                    <option value={0}>Admin (0)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="editStatus"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Status
                  </label>
                  <select
                    id="editStatus"
                    value={editStatus}
                    onChange={(e) =>
                      setEditStatus(e.target.value as "active" | "suspended")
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
                  onClick={closeEditModal}
                  disabled={editSubmitting}
                  className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSubmitting}
                  className="rounded-lg bg-[#2c4b7c] px-4 py-2 text-sm font-medium text-white hover:bg-[#223b62] disabled:opacity-60"
                >
                  {editSubmitting ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {userToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14233b]/55 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-user-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#dce3ed] bg-white p-6 shadow-xl">
            <h2
              id="delete-user-title"
              className="text-lg font-semibold text-[#1e293b]"
            >
              Delete User
            </h2>

            {deleteError && (
              <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {deleteError}
              </div>
            )}

            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#2c4b7c]">
                {userToDelete.username}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (!deleteSubmitting) {
                    setUserToDelete(null);
                    setDeleteError("");
                  }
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
          </div>
        </div>
      )}
    </div>
  );
}
