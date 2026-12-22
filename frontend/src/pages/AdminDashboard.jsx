import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { getAllUsers } from "../api/admin";
import { deleteRecipe, getRecipes } from "../api/recipes";

const INITIAL_COMMUNITY_ACTIVITY = [
  {
    id: 1,
    initials: "JD",
    avatarBg: "bg-[#e2dfff]",
    avatarText: "text-[#4a3fe5]",
    title: "Best spices for basic dorm pantry?",
    author: "Josh Davis",
    timeAgo: "10 mins ago",
  },
  {
    id: 2,
    initials: "KL",
    avatarBg: "bg-[#ffdbc9]",
    avatarText: "text-[#974400]",
    title: "Induction cooker safety tips in campus dorms",
    author: "Karen Lee",
    timeAgo: "1 hour ago",
  },
  {
    id: 3,
    initials: "MT",
    avatarBg: "bg-[#e2dfff]",
    avatarText: "text-[#4a3fe5]",
    title: "Weekly grocery budget under $35 exchange",
    author: "Marcus Thorne",
    timeAgo: "3 hours ago",
  },
  {
    id: 4,
    initials: "SL",
    avatarBg: "bg-[#ededf1]",
    avatarText: "text-[#1a1c1f]",
    title: "Easy high-protein lunch prep without stove",
    author: "Samantha Liu",
    timeAgo: "Yesterday",
  },
];

const INITIAL_MODERATION_ITEMS = [
  {
    id: 1,
    type: "Recent Review",
    title: "Review on Dorm Mug Brownie",
    reason: "Spam / off-topic link (@guest_99)",
  },
  {
    id: 2,
    type: "Recent Comment",
    title: "Comment on Creamy Tomato Pasta",
    reason: "Inappropriate language (@anon_cook)",
  },
  {
    id: 3,
    type: "Community Post",
    title: "Thread: Sell textbooks & cookware",
    reason: "Off-topic commercial post",
  },
  {
    id: 4,
    type: "Live Chat",
    title: "Message in #general-kitchen-help",
    reason: "Promotional link spam",
  },
];

function getInitials(name = "Admin") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "AD";
}

function formatDate(dateString) {
  if (!dateString) return "Recently";
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [usersCount, setUsersCount] = useState(0);
  const [recipes, setRecipes] = useState([]);
  const [moderationItems, setModerationItems] = useState(
    INITIAL_MODERATION_ITEMS,
  );
  const [resolvedToday, setResolvedToday] = useState(12);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    let ignore = false;
    Promise.all([getAllUsers(), getRecipes()])
      .then(([usersData, recipesData]) => {
        if (ignore) return;
        setUsersCount((usersData.users ?? []).length);
        setRecipes(Array.isArray(recipesData) ? recipesData : []);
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

  async function handleDeleteRecipe(id) {
    try {
      await deleteRecipe(id);
      setRecipes((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err.message);
    }
  }

  function handleRemoveFlagged(id) {
    setModerationItems((prev) => prev.filter((item) => item.id !== id));
    setResolvedToday((prev) => prev + 1);
  }

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  const adminName = user?.full_name || "Admin User";
  const adminEmail = user?.email || "admin@cookconnect.com";
  const adminInitials = getInitials(adminName);

  const statCards = [
    {
      label: "Total Users",
      value: loading ? "..." : usersCount.toLocaleString(),
      icon: "people",
    },
    {
      label: "Total Recipes",
      value: loading ? "..." : recipes.length.toLocaleString(),
      icon: "restaurant_menu",
    },
    {
      label: "Total Community Posts",
      value: INITIAL_COMMUNITY_ACTIVITY.length.toLocaleString(),
      icon: "forum",
    },
    {
      label: "Pending Reviews",
      value: moderationItems.length.toLocaleString(),
      icon: "rate_review",
    },
  ];

  return (
    <div className="mx-auto my-6 w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1760px]">
      <div className="flex flex-col gap-8 rounded-2xl bg-white p-5 sm:p-8">
        {/* Top Welcome Header */}
        <section className="flex flex-col justify-between gap-4 border-b border-[#e2e2e6] pb-6 lg:flex-row lg:items-center">
          <div className="flex flex-col gap-1">
            <h1 className="flex items-center gap-2.5 font-display text-2xl font-bold text-[#1a1c1f] sm:text-4xl">
              <span>Welcome back, {adminName}!</span>
              <img
                src="/icons/wave.svg"
                alt=""
                width={32}
                height={32}
                aria-hidden="true"
                className="size-7 sm:size-8"
              />
            </h1>
            <p className="text-sm text-[#464555] sm:text-base">
              Manage platform users, recipes, community discussions, and content
              moderation.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#e2e2e6] bg-white px-3 py-1.5">
            <span
              className="size-2 rounded-full bg-[#10b981]"
              aria-hidden="true"
            />
            <span className="text-xs font-medium text-[#464555]">
              System Status: Normal &bull; Database Active
            </span>
          </div>
        </section>

        <Alert>{error}</Alert>

        {/* 4 KPI Stat Cards */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <div
              key={stat.label}
              className="flex items-start justify-between rounded-xl border border-[#e2e2e6] bg-white p-5"
            >
              <div className="flex flex-col gap-2">
                <p className="text-xs font-medium text-[#464555]">
                  {stat.label}
                </p>
                <p className="font-display text-3xl font-bold text-[#1a1c1f] sm:text-4xl">
                  {stat.value}
                </p>
              </div>
              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                <span className="material-icons text-[24px]" aria-hidden="true">
                  {stat.icon}
                </span>
              </div>
            </div>
          ))}
        </section>

        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_384px]">
          {/* Left Column: Recent Recipes + Recent Community Activity */}
          <div className="flex min-w-0 flex-col gap-8">
            {/* Recent Recipes Table */}
            <section className="overflow-hidden rounded-xl border border-[#e2e2e6] bg-white">
              <div className="flex flex-col justify-between gap-2 border-b border-[#e2e2e6] px-6 py-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#1a1c1f]">
                    Recent Recipes
                  </h2>
                  <p className="text-xs text-[#464555]">
                    Latest community recipe uploads awaiting or recently
                    published
                  </p>
                </div>
                <Link
                  to="/admin/recipes"
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:text-brand-600"
                >
                  <span>View All Recipes</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#e2e2e6] bg-[#f8f8fa] text-xs font-semibold text-[#464555]">
                      <th className="px-6 py-3">Recipe Name</th>
                      <th className="px-4 py-3">Author</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-6 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ededf1]">
                    {loading && (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-6 py-6 text-center text-sm text-[#464555]"
                        >
                          Loading recipes...
                        </td>
                      </tr>
                    )}
                    {!loading && recipes.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-6 py-6 text-center text-sm text-[#464555]"
                        >
                          No recipes found yet.
                        </td>
                      </tr>
                    )}
                    {!loading &&
                      recipes.slice(0, 5).map((recipe) => (
                        <tr
                          key={recipe.id}
                          className="transition-colors hover:bg-[#f9f9fd]"
                        >
                          <td className="px-6 py-4 font-medium text-[#1a1c1f]">
                            {recipe.title}
                          </td>
                          <td className="px-4 py-4 text-[#464555]">
                            {recipe.author_name || "CookConnect Chef"}
                          </td>
                          <td className="px-4 py-4">
                            <span className="inline-flex rounded-full bg-[#f3f3f7] px-2.5 py-1 text-xs font-medium text-[#464555]">
                              {recipe.category}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-xs text-[#777587]">
                            {formatDate(recipe.created_at)}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <Link
                                to="/admin/recipes"
                                className="rounded border border-[#e2e2e6] px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50"
                              >
                                View
                              </Link>
                              <Link
                                to="/admin/recipes"
                                className="rounded border border-[#e2e2e6] px-2.5 py-1 text-xs font-medium text-[#464555] hover:bg-[#f3f3f7]"
                              >
                                Edit
                              </Link>
                              {confirmDeleteId === recipe.id ? (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteRecipe(recipe.id)}
                                  className="cursor-pointer rounded bg-[#ba1a1a] px-2.5 py-1 text-xs font-medium text-white hover:bg-red-800"
                                >
                                  Confirm
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(recipe.id)}
                                  className="cursor-pointer px-1.5 py-1 text-xs font-medium text-[#ba1a1a] hover:underline"
                                >
                                  Delete
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Recent Community Activity */}
            <section className="overflow-hidden rounded-xl border border-[#e2e2e6] bg-white">
              <div className="flex flex-col justify-between gap-2 border-b border-[#e2e2e6] px-6 py-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#1a1c1f]">
                    Recent Community Activity
                  </h2>
                  <p className="text-xs text-[#464555]">
                    Discussions, questions, and shared kitchen tips
                  </p>
                </div>
                <Link
                  to="/admin/community"
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:text-brand-600"
                >
                  <span>View Community</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>

              <div className="divide-y divide-[#e2e2e6]">
                {INITIAL_COMMUNITY_ACTIVITY.map((post) => (
                  <div
                    key={post.id}
                    className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${post.avatarBg} ${post.avatarText}`}
                      >
                        {post.initials}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-[#1a1c1f]">
                          {post.title}
                        </p>
                        <p className="text-xs text-[#777587]">
                          by{" "}
                          <span className="font-medium text-[#1a1c1f]">
                            {post.author}
                          </span>{" "}
                          &bull; {post.timeAgo}
                        </p>
                      </div>
                    </div>

                    <Link
                      to="/admin/community"
                      className="w-fit shrink-0 rounded border border-[#e2e2e6] px-3 py-1.5 text-xs font-medium text-brand-700 transition-colors hover:bg-brand-50"
                    >
                      View / Review
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Moderation Overview + Admin User Card */}
          <div className="flex flex-col gap-8">
            {/* Moderation Overview */}
            <section className="overflow-hidden rounded-xl border border-[#e2e2e6] bg-white">
              <div className="flex items-start justify-between border-b border-[#e2e2e6] p-5">
                <div className="flex flex-col gap-1.5">
                  <h2 className="font-display text-xl font-semibold text-[#1a1c1f]">
                    Moderation Overview
                  </h2>
                  <span className="inline-flex w-fit rounded bg-[#ffdad6] px-2 py-0.5 text-xs font-medium text-[#93000a]">
                    {moderationItems.length}{" "}
                    {moderationItems.length === 1
                      ? "item requires"
                      : "items require"}{" "}
                    review
                  </span>
                </div>
                <Link
                  to="/admin/moderation"
                  className="text-xs font-medium text-brand-700 hover:text-brand-600"
                >
                  Panel &rarr;
                </Link>
              </div>

              <div className="flex flex-col gap-3.5 p-4">
                {moderationItems.length === 0 ? (
                  <p className="rounded-lg bg-[#f9f9fb] p-4 text-center text-xs text-[#464555]">
                    All flagged items have been reviewed.
                  </p>
                ) : (
                  moderationItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-2.5 rounded-lg border border-[#e2e2e6] bg-[#f9f9fb] p-3"
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-medium text-[#777587]">
                          {item.type}
                        </span>
                        <p className="text-sm font-medium text-[#1a1c1f]">
                          {item.title}
                        </p>
                        <p className="flex items-center gap-1 text-xs font-medium text-[#ba1a1a]">
                          <span
                            className="material-icons text-[14px]"
                            aria-hidden="true"
                          >
                            flag
                          </span>
                          <span>{item.reason}</span>
                        </p>
                      </div>

                      <div className="flex items-center justify-end gap-2 border-t border-[#ebebed] pt-2">
                        <Link
                          to="/admin/moderation"
                          className="rounded border border-[#e2e2e6] bg-white px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50"
                        >
                          View
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleRemoveFlagged(item.id)}
                          className="cursor-pointer rounded bg-[#ba1a1a] px-2.5 py-1 text-xs font-medium text-white hover:bg-red-800"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="grid grid-cols-2 border-t border-[#e2e2e6] bg-[#f9f9fb] px-5 py-3 text-xs">
                <div>
                  <p className="font-medium text-[#464555]">Pending Reports:</p>
                  <p className="font-semibold text-[#ba1a1a]">
                    {moderationItems.length}
                  </p>
                </div>
                <div>
                  <p className="font-medium text-[#464555]">Resolved Today:</p>
                  <p className="font-semibold text-[#1a1c1f]">
                    {resolvedToday}
                  </p>
                </div>
              </div>
            </section>

            {/* Admin User Profile Quick Card */}
            <section className="flex flex-col gap-4 rounded-xl border border-[#e2e2e6] bg-white p-5">
              <div className="flex items-center gap-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-100 text-lg font-bold text-brand-700">
                  {adminInitials}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-base font-semibold text-[#1a1c1f]">
                    {adminName}
                  </p>
                  <p className="truncate text-xs font-medium text-[#777587]">
                    {adminEmail}
                  </p>
                  <p className="text-xs font-medium text-brand-700">
                    Role: Super Admin
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-[#e2e2e6] pt-3">
                <Link
                  to="/admin/profile"
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-[#e2e2e6] px-3 py-2 text-sm font-medium text-[#1a1c1f] transition-colors hover:bg-[#f3f3f7]"
                >
                  <span>Edit Profile</span>
                  <span
                    className="material-icons text-[18px] text-[#777587]"
                    aria-hidden="true"
                  >
                    manage_accounts
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#e2e2e6] px-3 py-2 text-sm font-medium text-[#ba1a1a] transition-colors hover:bg-red-50"
                >
                  <span>Logout</span>
                  <span
                    className="material-icons text-[18px]"
                    aria-hidden="true"
                  >
                    logout
                  </span>
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
