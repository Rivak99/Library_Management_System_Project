import { useState, useMemo } from "react";
import "./index.css";
import Nav from "../components/Nav";

interface User {
  id: number;
  username: string;
  email: string;
  role: 0 | 1; // 0 = Admin, 1 = Member
  status: "active" | "suspended";
  joinedAt: string;
}

const INITIAL_USERS: User[] = [
  {
    id: 47,
    username: "riva1234",
    email: "riva1234@gmail.com",
    role: 0,
    status: "active",
    joinedAt: "2026-09-12",
  },
  {
    id: 48,
    username: "jouja1234",
    email: "jouja1234@gmail.com",
    role: 1,
    status: "active",
    joinedAt: "2026-10-03",
  },
  {
    id: 49,
    username: "salma_k",
    email: "salma.k@example.com",
    role: 1,
    status: "active",
    joinedAt: "2026-10-18",
  },
  {
    id: 50,
    username: "tariq_m",
    email: "tariq.m@example.com",
    role: 1,
    status: "suspended",
    joinedAt: "2026-10-25",
  },
];

export default function ManageUsers() {
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "0" | "1">("all");

  // Edit modal state
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editUsername, setEditUsername] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editRole, setEditRole] = useState<0 | 1>(1);
  const [editStatus, setEditStatus] = useState<"active" | "suspended">(
    "active",
  );

  // Delete confirmation modal state
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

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

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setEditUsername(user.username);
    setEditEmail(user.email);
    setEditRole(user.role);
    setEditStatus(user.status);
  };

  const closeEditModal = () => {
    setEditingUser(null);
  };

  const handleUpdateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser || !editUsername.trim() || !editEmail.trim()) return;

    // TODO: Replace with PUT / PATCH request to backend API later
    setUsers((prev) =>
      prev.map((u) =>
        u.id === editingUser.id
          ? {
              ...u,
              username: editUsername.trim(),
              email: editEmail.trim(),
              role: editRole,
              status: editStatus,
            }
          : u,
      ),
    );

    closeEditModal();
  };

  const handleConfirmDelete = () => {
    if (!userToDelete) return;

    // TODO: Replace with DELETE request to backend API later
    setUsers((prev) => prev.filter((u) => u.id !== userToDelete.id));
    setUserToDelete(null);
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
                Search members by username, update roles or account status, and
                remove accounts.
              </p>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <span className="rounded-full border border-[#dce3ed] bg-white px-4 py-1.5 font-medium text-[#2c4b7c] shadow-2xs">
                Total Users:{" "}
                <strong className="font-bold text-[#1e293b]">
                  {users.length}
                </strong>
              </span>
            </div>
          </div>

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
                  {filteredUsers.length > 0 ? (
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
                          {user.status === "active" ? (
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
                          {user.joinedAt}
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
                              onClick={() => setUserToDelete(user)}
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
                        No users found matching{" "}
                        <span className="font-semibold text-[#2c4b7c]">
                          &ldquo;{searchQuery}&rdquo;
                        </span>
                        .
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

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

            <form onSubmit={handleUpdateUser} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="editUsername"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Username
                </label>
                <input
                  id="editUsername"
                  type="text"
                  required
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#cbd5e1] px-3 py-2 text-sm text-[#1e293b] focus:border-[#2c4b7c] focus:ring-2 focus:ring-[#2c4b7c]/15 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="editEmail"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Email
                </label>
                <input
                  id="editEmail"
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#cbd5e1] px-3 py-2 text-sm text-[#1e293b] focus:border-[#2c4b7c] focus:ring-2 focus:ring-[#2c4b7c]/15 focus:outline-none"
                />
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
                  className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#2c4b7c] px-4 py-2 text-sm font-medium text-white hover:bg-[#223b62]"
                >
                  Save Changes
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
                onClick={() => setUserToDelete(null)}
                className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
