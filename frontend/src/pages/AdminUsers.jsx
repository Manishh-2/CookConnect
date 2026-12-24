import { useEffect, useMemo, useState } from "react";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { useDebounce } from "../hooks/useDebounce";
import { createAdminUser, deleteUserById, getAllUsers } from "../api/admin";

const PAGE_SIZE = 10;

const ROLE_FILTERS = [
  { label: "All Roles", value: "all" },
  { label: "User", value: "user" },
  { label: "Admin", value: "admin" },
];

const EMPTY_CREATE_FORM = {
  fullName: "",
  email: "",
  password: "",
  role: "user",
};

function getInitials(name = "User") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "U";
}

function formatDate(dateString) {
  if (!dateString) return "-";
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);

  const [selectedUser, setSelectedUser] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState(EMPTY_CREATE_FORM);
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  const debouncedSearch = useDebounce(search, 250);

  useEffect(() => {
    let ignore = false;
    getAllUsers()
      .then((data) => {
        if (ignore) return;
        setUsers(data.users ?? []);
        setError("");
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const filteredUsers = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const list = users.filter((account) => {
      if (roleFilter !== "all" && account.role !== roleFilter) return false;
      if (!q) return true;
      return (
        (account.full_name || "").toLowerCase().includes(q) ||
        (account.email || "").toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "oldest") {
        return new Date(a.created_at || 0) - new Date(b.created_at || 0);
      }
      if (sortBy === "name") {
        return (a.full_name || "").localeCompare(b.full_name || "");
      }
      return new Date(b.created_at || 0) - new Date(a.created_at || 0);
    });
  }, [users, debouncedSearch, roleFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedUsers = filteredUsers.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  function openCreateModal() {
    setCreateForm(EMPTY_CREATE_FORM);
    setCreateError("");
    setCreateOpen(true);
  }

  async function handleCreateUser(e) {
    e.preventDefault();
    setCreateError("");
    const fullName = createForm.fullName.trim();
    const email = createForm.email.trim();
    const password = createForm.password;

    if (fullName.length < 2) {
      setCreateError("Full name must be at least 2 characters.");
      return;
    }
    if (!email || !email.includes("@")) {
      setCreateError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setCreateError("Password must be at least 8 characters.");
      return;
    }

    setCreating(true);
    try {
      const data = await createAdminUser({
        fullName,
        email,
        password,
        role: createForm.role,
      });
      if (data?.user) {
        setUsers((prev) => [data.user, ...prev]);
      }
      setCreateOpen(false);
      setNotice(`Created ${createForm.role} account for "${fullName}".`);
    } catch (err) {
      setCreateError(err.message || "Could not create user.");
    } finally {
      setCreating(false);
    }
  }

  async function handleDeleteUser(account) {
    setError("");
    setNotice("");
    setDeleting(true);
    try {
      await deleteUserById(account.id);
      setUsers((prev) => prev.filter((item) => item.id !== account.id));
      setConfirmDeleteId(null);
      if (selectedUser?.id === account.id) {
        setSelectedUser(null);
      }
      setNotice(`Deleted user "${account.full_name}"`);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="mx-auto my-6 w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1760px]">
      <div className="flex flex-col gap-6 rounded-2xl bg-white p-5 sm:p-8">
        {/* Page Header */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl font-bold text-[#1a1c1f] sm:text-4xl">
              User Management
            </h1>
            <p className="text-sm text-[#464555] sm:text-base">
              Manage registered users and create new accounts.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-11 w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
          >
            <span className="material-icons text-[18px]" aria-hidden="true">
              person_add
            </span>
            <span>Add User</span>
          </button>
        </section>

        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>

        {/* Search & Filter Toolbar */}
        <section className="flex flex-col gap-3 rounded-xl border border-[#c7c4d8] bg-white p-4 xl:flex-row xl:items-center xl:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 xl:max-w-[460px]">
            <span
              className="material-icons pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[20px] text-[#777587]"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search users by name or email..."
              className="h-11 w-full rounded-lg border border-[#c7c4d8] bg-white pr-4 pl-10 text-sm text-[#1a1c1f] outline-none placeholder:text-[#8c8d8f] focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
            />
          </div>

          {/* Role Pills, Sort & Count */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center rounded-lg border border-[#c7c4d8] bg-[#f3f3f7] p-1">
              {ROLE_FILTERS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => {
                    setRoleFilter(item.value);
                    setPage(1);
                  }}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                    roleFilter === item.value
                      ? "bg-brand-700 text-white"
                      : "text-[#464555] hover:text-[#1a1c1f]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <select
              aria-label="Sort users"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 rounded-lg border border-[#c7c4d8] bg-white px-3 text-sm font-medium text-[#1a1c1f] outline-none focus:border-brand-600"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name">Name (A–Z)</option>
            </select>

            <span className="ml-auto text-xs font-medium text-[#464555] xl:ml-1">
              Showing{" "}
              <strong className="text-[#1a1c1f]">
                {paginatedUsers.length}
              </strong>{" "}
              of{" "}
              <strong className="text-[#1a1c1f]">
                {filteredUsers.length}
              </strong>{" "}
              users
            </span>
          </div>
        </section>

        {/* Users Table */}
        <section className="overflow-hidden rounded-xl border border-[#c7c4d8] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#c7c4d8] bg-[#f3f3f7] text-sm font-normal text-[#464555]">
                  <th className="px-4 py-3.5">User</th>
                  <th className="px-4 py-3.5">Email</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Joined Date</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ededf1]">
                {loading && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-sm text-[#464555]"
                    >
                      Loading users...
                    </td>
                  </tr>
                )}
                {!loading && paginatedUsers.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-sm text-[#464555]"
                    >
                      No users match your search or filter.
                    </td>
                  </tr>
                )}
                {!loading &&
                  paginatedUsers.map((account) => {
                    const name = account.full_name || "User";
                    const initials = getInitials(name);
                    const isAdminRole = account.role === "admin";
                    const isSelf = account.id === currentUser?.id;

                    return (
                      <tr
                        key={account.id}
                        className="transition-colors hover:bg-[#f9f9fd]"
                      >
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <span
                              className={`flex size-9 shrink-0 items-center justify-center rounded-full border font-display text-sm font-semibold ${
                                isAdminRole
                                  ? "border-brand-600 bg-brand-600 text-white"
                                  : "border-[#c3c0ff] bg-brand-100 text-[#331ed1]"
                              }`}
                            >
                              {initials}
                            </span>
                            <span className="font-display text-[15px] font-semibold text-[#1a1c1f]">
                              {name}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-3.5 text-[#464555]">
                          {account.email}
                        </td>

                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                              isAdminRole
                                ? "bg-brand-600 text-white"
                                : "bg-[#e2e2e6] text-[#464555]"
                            }`}
                          >
                            {account.role}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 text-[#464555]">
                          {formatDate(account.created_at)}
                        </td>

                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDeleteId(null);
                                setSelectedUser(account);
                              }}
                              className="cursor-pointer rounded-lg border border-[#c7c4d8] px-3 py-1.5 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-50"
                            >
                              View
                            </button>

                            {isSelf ? (
                              <span className="rounded-lg border border-[#ededf1] bg-[#f8f8fa] px-3 py-1.5 text-xs font-medium text-[#777587]">
                                You
                              </span>
                            ) : confirmDeleteId === account.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={deleting}
                                  onClick={() => handleDeleteUser(account)}
                                  className="cursor-pointer rounded-lg bg-[#ba1a1a] px-3 py-1.5 text-xs font-medium text-white hover:bg-red-800 disabled:opacity-60"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="cursor-pointer rounded-lg border border-[#c7c4d8] px-2.5 py-1.5 text-xs font-medium text-[#464555] hover:bg-[#f3f3f7]"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(account.id)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#eababa] px-2.5 py-1.5 text-sm font-medium text-[#ba1a1a] transition-colors hover:bg-red-50"
                              >
                                <span
                                  className="material-icons text-[16px]"
                                  aria-hidden="true"
                                >
                                  delete
                                </span>
                                <span>Delete</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-[#c7c4d8] bg-white px-4 py-3 text-xs sm:flex-row">
            <p className="font-medium text-[#464555]">
              Showing{" "}
              <strong className="text-[#1a1c1f]">
                {filteredUsers.length === 0 ? 0 : startIndex + 1}–
                {Math.min(startIndex + PAGE_SIZE, filteredUsers.length)}
              </strong>{" "}
              of{" "}
              <strong className="text-[#1a1c1f]">
                {filteredUsers.length}
              </strong>{" "}
              users
            </p>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium text-[#464555] transition-colors hover:bg-[#f3f3f7] disabled:cursor-not-allowed disabled:text-[#b5b5bb]"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                (num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setPage(num)}
                    className={`flex size-8 cursor-pointer items-center justify-center rounded-md text-sm font-medium transition-colors ${
                      num === safePage
                        ? "bg-brand-600 text-white"
                        : "text-[#464555] hover:bg-[#f3f3f7]"
                    }`}
                  >
                    {num}
                  </button>
                ),
              )}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium text-[#464555] transition-colors hover:bg-[#f3f3f7] disabled:cursor-not-allowed disabled:text-[#b5b5bb]"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* User Details Modal */}
      {selectedUser && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-details-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="w-full max-w-[512px] overflow-hidden rounded-xl border border-[#c7c4d8] bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#ededf1] px-6 py-4">
              <h2
                id="user-details-title"
                className="font-display text-xl font-semibold text-[#1a1c1f]"
              >
                User Details
              </h2>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Close modal"
                className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[#777587] hover:bg-[#f3f3f7] hover:text-[#1a1c1f]"
              >
                <span className="material-icons text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex flex-col gap-5 p-6">
              <div className="flex items-center gap-4">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full border border-[#c3c0ff] bg-brand-100 font-display text-xl font-bold text-[#331ed1]">
                  {getInitials(selectedUser.full_name)}
                </span>
                <div className="min-w-0">
                  <h3 className="truncate font-display text-lg font-semibold text-[#1a1c1f]">
                    {selectedUser.full_name}
                  </h3>
                  <p className="truncate text-sm text-[#464555]">
                    {selectedUser.email}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                        selectedUser.role === "admin"
                          ? "bg-brand-600 text-white"
                          : "bg-[#e2e2e6] text-[#464555]"
                      }`}
                    >
                      {selectedUser.role}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4 rounded-xl border border-[#e2e2e6] bg-[#f8f8fa] p-4">
                <div>
                  <p className="text-xs font-medium text-[#777587]">Bio</p>
                  <p className="mt-1 text-sm leading-relaxed text-[#1a1c1f]">
                    {selectedUser.bio ||
                      "Home cooking enthusiast and student sharing quick, budget-friendly dorm recipes on CookConnect."}
                  </p>
                </div>

                <div className="border-t border-[#e2e2e6] pt-3">
                  <p className="text-xs font-medium text-[#777587]">
                    Joined Date
                  </p>
                  <p className="mt-0.5 font-display text-sm font-semibold text-[#1a1c1f]">
                    {formatDate(selectedUser.created_at)}
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 border-t border-[#ededf1] px-6 py-4">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="cursor-pointer rounded-lg border border-[#c7c4d8] px-4 py-2 text-sm font-medium text-[#1a1c1f] hover:bg-[#f3f3f7]"
              >
                Close
              </button>
              {selectedUser.id !== currentUser?.id && (
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => handleDeleteUser(selectedUser)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#ba1a1a] px-4 py-2 text-sm font-medium text-white hover:bg-red-800 disabled:opacity-60"
                >
                  <span>{deleting ? "Deleting..." : "Delete User"}</span>
                  <span
                    className="material-icons text-[16px]"
                    aria-hidden="true"
                  >
                    delete
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-user-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          onClick={() => setCreateOpen(false)}
        >
          <div
            className="w-full max-w-[480px] overflow-hidden rounded-xl border border-[#c7c4d8] bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#ededf1] px-6 py-4">
              <h2
                id="create-user-title"
                className="font-display text-xl font-semibold text-[#1a1c1f]"
              >
                Create New User
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Close modal"
                className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[#777587] hover:bg-[#f3f3f7] hover:text-[#1a1c1f]"
              >
                <span className="material-icons text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <form
              onSubmit={handleCreateUser}
              className="flex flex-col gap-4 p-6"
            >
              <Alert>{createError}</Alert>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="create-full-name"
                  className="text-sm font-medium text-[#1a1c1f]"
                >
                  Full Name *
                </label>
                <input
                  id="create-full-name"
                  type="text"
                  required
                  value={createForm.fullName}
                  onChange={(e) =>
                    setCreateForm((prev) => ({
                      ...prev,
                      fullName: e.target.value,
                    }))
                  }
                  placeholder="Jane Doe"
                  className="h-11 rounded-lg border border-[#c7c4d8] px-3.5 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="create-email"
                  className="text-sm font-medium text-[#1a1c1f]"
                >
                  Email *
                </label>
                <input
                  id="create-email"
                  type="email"
                  required
                  value={createForm.email}
                  onChange={(e) =>
                    setCreateForm((prev) => ({
                      ...prev,
                      email: e.target.value,
                    }))
                  }
                  placeholder="jane@example.com"
                  className="h-11 rounded-lg border border-[#c7c4d8] px-3.5 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="create-password"
                    className="text-sm font-medium text-[#1a1c1f]"
                  >
                    Password *
                  </label>
                  <input
                    id="create-password"
                    type="password"
                    required
                    minLength={8}
                    value={createForm.password}
                    onChange={(e) =>
                      setCreateForm((prev) => ({
                        ...prev,
                        password: e.target.value,
                      }))
                    }
                    placeholder="Min. 8 characters"
                    className="h-11 rounded-lg border border-[#c7c4d8] px-3.5 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="create-role"
                    className="text-sm font-medium text-[#1a1c1f]"
                  >
                    Role
                  </label>
                  <select
                    id="create-role"
                    value={createForm.role}
                    onChange={(e) =>
                      setCreateForm((prev) => ({
                        ...prev,
                        role: e.target.value,
                      }))
                    }
                    className="h-11 rounded-lg border border-[#c7c4d8] bg-white px-3.5 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-[#ededf1] pt-4">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="cursor-pointer rounded-lg border border-[#c7c4d8] px-4 py-2 text-sm font-medium text-[#1a1c1f] hover:bg-[#f3f3f7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="cursor-pointer rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {creating ? "Creating..." : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
