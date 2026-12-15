import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import { getAllUsers } from "../api/admin";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  return (
    <div className="mx-auto my-6 w-full max-w-[1280px] px-4 sm:px-6 lg:px-0">
      <div className="flex flex-col gap-6 rounded-2xl bg-white px-5 py-8 sm:px-10 sm:py-12">
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-[#ededf1] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#c7c4d8] bg-[#f3f3f7] px-3 py-0.5">
              <span className="text-xs font-medium text-brand-800">
                Admin Area
              </span>
              <span
                className="size-2 rounded-full bg-brand-600"
                aria-hidden="true"
              />
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold text-[#1a1c1f] sm:text-3xl">
              User Management
            </h1>
            <p className="mt-1 text-sm text-[#464555]">
              Only admins can view this page ({users.length}{" "}
              {users.length === 1 ? "account" : "accounts"} registered).
            </p>
          </div>

          <Button as={Link} to="/recipes" variant="outline">
            Manage Recipes
          </Button>
        </div>

        <Alert>{error}</Alert>

        {loading && <p className="text-sm text-[#464555]">Loading users...</p>}

        {!loading && !error && (
          <div className="overflow-x-auto rounded-xl border border-[#c7c4d8]">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#ededf1] bg-[#f8f8fa] text-xs font-semibold uppercase tracking-wide text-[#777587]">
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ededf1]">
                {users.map((account) => {
                  const name = account.full_name || "User";
                  const initial = name.charAt(0).toUpperCase();
                  const isAdminRole = account.role === "admin";
                  return (
                    <tr
                      key={account.id}
                      className="transition-colors hover:bg-[#f9f9fd]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                              isAdminRole
                                ? "bg-brand-600 text-white"
                                : "bg-brand-100 text-brand-800"
                            }`}
                          >
                            {initial}
                          </span>
                          <span className="font-medium text-[#1a1c1f]">
                            {name}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[#464555]">
                        {account.email}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            isAdminRole
                              ? "bg-brand-100 text-brand-700"
                              : "bg-[#f3f3f7] text-[#464555]"
                          }`}
                        >
                          {account.role}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-[#464555]">
                        {account.created_at
                          ? new Date(account.created_at).toLocaleDateString()
                          : "-"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
