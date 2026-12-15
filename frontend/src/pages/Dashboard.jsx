import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Card from "../components/ui/Card";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";
import { api } from "../api/client";

export default function Dashboard() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/auth/me")
      .then((data) => setProfile(data.user))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  const displayName = profile?.full_name || user?.full_name || "Chef";
  const initial = displayName.charAt(0).toUpperCase();
  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString()
    : null;

  return (
    <div className="mx-auto my-6 w-full max-w-[1280px] px-4 sm:px-6 lg:px-0">
      <div className="flex flex-col gap-8 rounded-2xl bg-white px-5 py-8 sm:px-10 sm:py-12">
        {/* Welcome Banner */}
        <section className="flex flex-col justify-between gap-6 border-b border-[#ededf1] pb-8 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand-600 font-display text-2xl font-bold text-white">
              {initial}
            </span>
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#c7c4d8] bg-[#f3f3f7] px-3 py-0.5">
                <span className="text-xs font-medium text-brand-800">
                  Signed in
                </span>
                <span
                  className="size-2 rounded-full bg-brand-600"
                  aria-hidden="true"
                />
              </div>
              <h1 className="mt-2 font-display text-2xl font-bold text-[#1a1c1f] sm:text-3xl">
                Welcome, {displayName}
              </h1>
              <p className="mt-1 text-sm text-[#464555]">
                Role:{" "}
                <span className="font-medium capitalize">
                  {profile?.role || user?.role || "user"}
                </span>
                {memberSince ? ` \u2022 Member since ${memberSince}` : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button as={Link} to="/recipes">
              Explore Recipes
            </Button>
            {isAdmin && (
              <Button as={Link} to="/admin/users" variant="outline">
                Admin Users
              </Button>
            )}
            <Button variant="ghost" onClick={handleLogout}>
              <span className="material-icons text-[18px]" aria-hidden="true">
                logout
              </span>
              Log Out
            </Button>
          </div>
        </section>

        {/* Protected Route Verification */}
        <section className="flex flex-col gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1a1c1f]">
              Your CookConnect Account
            </h2>
            <p className="mt-1 text-sm text-[#464555]">
              This dashboard is guarded by <code>ProtectedRoute</code> and
              verifies your session against the protected{" "}
              <code>/api/auth/me</code> endpoint.
            </p>
          </div>

          {loading && (
            <p className="text-sm text-[#464555]">
              Verifying your session...
            </p>
          )}
          <Alert>{error}</Alert>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="p-6">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                  <span className="material-icons text-[20px]" aria-hidden="true">
                    person
                  </span>
                </span>
                <div>
                  <p className="text-xs font-medium text-[#777587]">
                    Full Name
                  </p>
                  <p className="font-display text-base font-semibold text-[#1a1c1f]">
                    {displayName}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                  <span className="material-icons text-[20px]" aria-hidden="true">
                    mail
                  </span>
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#777587]">Email</p>
                  <p className="truncate font-display text-base font-semibold text-[#1a1c1f]">
                    {profile?.email || user?.email}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                  <span className="material-icons text-[20px]" aria-hidden="true">
                    verified_user
                  </span>
                </span>
                <div>
                  <p className="text-xs font-medium text-[#777587]">
                    Account Role
                  </p>
                  <p className="font-display text-base font-semibold capitalize text-[#1a1c1f]">
                    {profile?.role || user?.role || "user"}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
}
