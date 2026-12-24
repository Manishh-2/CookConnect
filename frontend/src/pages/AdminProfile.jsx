import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import AvatarUploader from "../components/profile/AvatarUploader";
import { useAuth } from "../hooks/useAuth";

function formatLongDate(dateString) {
  if (!dateString) return "Recently joined";
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function AdminProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [department, setDepartment] = useState(
    "Campus Culinary Platform Operations",
  );
  const [bio, setBio] = useState(
    "Platform administrator overseeing community moderation, verified student recipe quality, and recipe catalog integrity for the CookConnect network.",
  );
  const [editing, setEditing] = useState(false);
  const [draftDepartment, setDraftDepartment] = useState(department);
  const [draftBio, setDraftBio] = useState(bio);
  const [notice, setNotice] = useState("");

  const displayName = user?.full_name || "Admin";
  const email = user?.email || "admin@cookconnect.com";
  const adminId = `CC-ADM-${String(user?.id || 1).padStart(4, "0")}`;
  const joinedDate = formatLongDate(user?.created_at);

  function startEditing() {
    setNotice("");
    setDraftDepartment(department);
    setDraftBio(bio);
    setEditing(true);
  }

  function handleSave(e) {
    e.preventDefault();
    setDepartment(draftDepartment.trim() || department);
    setBio(draftBio.trim() || bio);
    setEditing(false);
    setNotice("Admin profile details updated.");
  }

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true, state: null });
  }

  return (
    <div className="mx-auto my-6 w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1760px]">
      <div className="flex flex-col gap-7 rounded-2xl bg-white px-5 py-8 sm:px-8 sm:py-10">
        {/* Back Link */}
        <div>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-800 transition-colors hover:text-brand-600"
          >
            <span className="material-icons text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Dashboard</span>
          </Link>
        </div>

        {/* Page Header */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl font-bold text-[#1a1c1f] sm:text-4xl">
              Admin Profile
            </h1>
            <p className="text-sm text-[#464555] sm:text-base">
              Manage your administrator account credentials and personal
              details.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#c7c4d8] bg-white px-3 py-1">
            <span
              className="material-icons text-[16px] text-brand-700"
              aria-hidden="true"
            >
              verified_user
            </span>
            <span className="text-xs font-medium text-[#464555]">
              Verified Admin Node
            </span>
          </div>
        </section>

        <Alert type="success">{notice}</Alert>

        {/* Main Profile Card */}
        <section className="overflow-hidden rounded-2xl border border-[#c7c4d8] bg-white">
          {/* Subtle Top Accent Space */}
          <div className="h-16 bg-gradient-to-r from-[#f8f8fc] via-[#f0efff] to-[#f8f8fc] sm:h-20" />

          <div className="flex flex-col gap-6 px-5 pb-6 sm:px-8 sm:pb-8">
            {/* Identity Header */}
            <div className="-mt-8 flex flex-col justify-between gap-4 border-b border-[#e2e2e6] pb-6 sm:flex-row sm:items-end">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                <Avatar
                  user={user}
                  size="lg"
                  className="rounded-2xl border-4 border-white shadow-sm"
                />

                <div className="flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-display text-2xl font-bold text-[#1a1c1f]">
                      {displayName}
                    </h2>
                    <span className="rounded-full bg-brand-600 px-2.5 py-0.5 text-xs font-medium text-white">
                      Super Administrator
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#a7f3d0] bg-[#ecfdf5] px-2.5 py-0.5 text-xs font-medium text-[#047857]">
                      <span>Active</span>
                      <span
                        className="size-1.5 rounded-full bg-[#10b981]"
                        aria-hidden="true"
                      />
                    </span>
                  </div>

                  <p className="flex items-center gap-1.5 text-sm text-[#464555]">
                    <span
                      className="material-icons text-[16px] text-[#777587]"
                      aria-hidden="true"
                    >
                      alternate_email
                    </span>
                    <span>{email}</span>
                  </p>
                </div>
              </div>

              {!editing && (
                <button
                  type="button"
                  onClick={startEditing}
                  className="inline-flex h-10 w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-brand-700 px-4 text-sm font-medium text-white transition-colors hover:bg-brand-600"
                >
                  <span
                    className="material-icons text-[18px]"
                    aria-hidden="true"
                  >
                    edit
                  </span>
                  <span>Edit Profile</span>
                </button>
              )}
            </div>

            {/* Credentials Section Header */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-[#1a1c1f]">
                Account Credentials &amp; Identity
              </h3>
              <span className="text-xs font-medium text-[#464555]">
                Admin ID: {adminId}
              </span>
            </div>

            {/* Credentials Grid */}
            <form onSubmit={handleSave} className="flex flex-col gap-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-xl border border-[#dddce8] bg-[#f9f9fd] p-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#e2e2e6] text-[#464555]">
                    <span
                      className="material-icons text-[20px]"
                      aria-hidden="true"
                    >
                      badge
                    </span>
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#464555]">
                      Full Name
                    </p>
                    <p className="truncate font-display text-base font-semibold text-[#1a1c1f]">
                      {displayName}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-[#dddce8] bg-[#f9f9fd] p-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#e2e2e6] text-[#464555]">
                    <span
                      className="material-icons text-[20px]"
                      aria-hidden="true"
                    >
                      mail
                    </span>
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#464555]">Email</p>
                    <p className="truncate font-display text-base font-semibold text-[#1a1c1f]">
                      {email}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-[#dddce8] bg-[#f9f9fd] p-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#e2e2e6] text-[#464555]">
                    <span
                      className="material-icons text-[20px]"
                      aria-hidden="true"
                    >
                      shield
                    </span>
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#464555]">Role</p>
                    <p className="font-display text-base font-semibold text-[#1a1c1f]">
                      Administrator / Community Moderator
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-[#dddce8] bg-[#f9f9fd] p-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#e2e2e6] text-[#464555]">
                    <span
                      className="material-icons text-[20px]"
                      aria-hidden="true"
                    >
                      apartment
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#464555]">
                      Department
                    </p>
                    {editing ? (
                      <input
                        type="text"
                        value={draftDepartment}
                        onChange={(e) => setDraftDepartment(e.target.value)}
                        className="mt-1 h-9 w-full rounded-lg border border-[#c7c4d8] bg-white px-3 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                      />
                    ) : (
                      <p className="font-display text-base font-semibold text-[#1a1c1f]">
                        {department}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-[#dddce8] bg-[#f9f9fd] p-4 sm:col-span-2">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#e2e2e6] text-[#464555]">
                    <span
                      className="material-icons text-[20px]"
                      aria-hidden="true"
                    >
                      calendar_today
                    </span>
                  </span>
                  <div>
                    <p className="text-xs font-medium text-[#464555]">
                      Joined Date
                    </p>
                    <p className="font-display text-base font-semibold text-[#1a1c1f]">
                      {joinedDate}
                    </p>
                  </div>
                </div>
              </div>

              {/* Administrative Bio */}
              <div className="flex flex-col gap-2 rounded-xl border border-[#dddce8] bg-[#f9f9fd] p-5">
                <div className="flex items-center gap-2">
                  <span
                    className="material-icons text-[20px] text-brand-700"
                    aria-hidden="true"
                  >
                    description
                  </span>
                  <span className="text-sm font-medium text-[#1a1c1f]">
                    Administrative Bio
                  </span>
                </div>
                {editing ? (
                  <textarea
                    rows={3}
                    value={draftBio}
                    onChange={(e) => setDraftBio(e.target.value)}
                    className="w-full rounded-lg border border-[#c7c4d8] bg-white p-3 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                  />
                ) : (
                  <p className="text-sm leading-relaxed text-[#464555] sm:text-base">
                    {bio}
                  </p>
                )}
              </div>

              {/* Bottom Action Bar */}
              <div className="flex flex-col justify-between gap-4 border-t border-[#e2e2e6] pt-6 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-3">
                  {editing ? (
                    <>
                      <button
                        type="submit"
                        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-brand-700 px-4 text-sm font-medium text-white hover:bg-brand-600"
                      >
                        <span
                          className="material-icons text-[18px]"
                          aria-hidden="true"
                        >
                          check
                        </span>
                        <span>Save Changes</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditing(false)}
                        className="h-10 cursor-pointer rounded-lg border border-[#c7c4d8] px-4 text-sm font-medium text-[#1a1c1f] hover:bg-[#f3f3f7]"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={startEditing}
                      className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-brand-700 px-4 text-sm font-medium text-white hover:bg-brand-600"
                    >
                      <span
                        className="material-icons text-[18px]"
                        aria-hidden="true"
                      >
                        edit
                      </span>
                      <span>Edit Profile</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-[#eababa] bg-white px-4 text-sm font-medium text-[#ba1a1a] transition-colors hover:bg-red-50"
                  >
                    <span
                      className="material-icons text-[18px]"
                      aria-hidden="true"
                    >
                      logout
                    </span>
                    <span>Log Out</span>
                  </button>
                </div>

                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1 text-sm font-medium text-[#464555] transition-colors hover:text-brand-600"
                >
                  <span>Back to Dashboard</span>
                  <span
                    className="material-icons text-[18px]"
                    aria-hidden="true"
                  >
                    chevron_right
                  </span>
                </Link>
              </div>
            </form>
          </div>
        </section>

        {/* Optional Admin Profile Picture Card */}
        <section className="grid grid-cols-1 items-center gap-6 rounded-2xl border border-[#c7c4d8] bg-white p-6 sm:p-8 lg:grid-cols-[1fr_340px]">
          <div className="flex flex-col gap-2">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#f3f3f7] px-3 py-0.5 text-xs font-medium text-[#4a3fe5]">
              Optional for Administrators
            </span>
            <h2 className="font-display text-xl font-semibold text-[#1a1c1f]">
              Admin Profile Picture
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-[#464555]">
              Regular CookConnect users must maintain a profile picture, while
              administrators can optionally upload or remove a profile photo at
              any time.
            </p>
          </div>
          <AvatarUploader />
        </section>
      </div>
    </div>
  );
}
