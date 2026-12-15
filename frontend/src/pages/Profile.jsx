import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { deleteRecipe, getRecipes, updateRecipe } from "../api/recipes";

const DEFAULT_BIO =
  "Computer Science sophomore passionate about quick, budget-friendly dorm recipes using simple pantry ingredients and an air fryer.";

const SHOWCASE_RECIPES = [
  {
    id: "showcase-1",
    detailId: 1,
    title: "One-Pan Herb Garlic Spaghetti",
    category: "Dinner",
    cook_time: "15 mins",
    tagLabel: "Easy Prep",
    tagIcon: "local_fire_department",
    rating: 4.9,
    status: "Published",
    description:
      "Tender pasta cooked right in garlic-infused vegetable broth, finished with dried oregano, chili flakes, and grated parmesan.",
    image_url: "/images/profile-spaghetti.png",
    created_at: "2026-04-12T10:30:00.000Z",
    isBackend: false,
  },
  {
    id: "showcase-2",
    detailId: 2,
    title: "Air Fryer Custard French Toast",
    category: "Breakfast",
    cook_time: "10 mins",
    tagLabel: "Air Fryer",
    tagIcon: "kitchen",
    rating: 4.8,
    status: "Published",
    description:
      "Thick brioche bread dipped in a rich vanilla-cinnamon milk custard, air-fried until puffed, golden, and crispy around the edges.",
    image_url: "/images/profile-french-toast.png",
    created_at: "2026-04-10T09:15:00.000Z",
    isBackend: false,
  },
  {
    id: "showcase-3",
    detailId: 3,
    title: "Mini Fridge Vegetable Fried Rice",
    category: "Lunch",
    cook_time: "18 mins",
    tagLabel: "Budget Savvy",
    tagIcon: "savings",
    rating: 4.9,
    status: "Published",
    description:
      "The ultimate dorm clean-out lunch using day-old microwaved rice, frozen veggies, soy sauce, and a dash of toasted sesame oil.",
    image_url: "/images/profile-fried-rice.png",
    created_at: "2026-04-07T14:45:00.000Z",
    isBackend: false,
  },
];

const USER_REVIEWS = [
  {
    id: "rev-1",
    recipeId: 1,
    recipeTitle: "Creamy Garlic Herb Pasta",
    rating: 5,
    date: "2 days ago",
    comment:
      "Swapped heavy cream for oat milk and added a pinch of nutmeg. Came together in one pot between lectures!",
    helpful: 14,
  },
  {
    id: "rev-2",
    recipeId: 2,
    recipeTitle: "Berry Acai Smoothie Bowl",
    rating: 5,
    date: "6 days ago",
    comment:
      "Frozen banana + a splash of almond milk made the texture super thick even with my mini dorm blender.",
    helpful: 9,
  },
  {
    id: "rev-3",
    recipeId: 4,
    recipeTitle: "Dark Chocolate Lava Pots",
    rating: 4,
    date: "2 weeks ago",
    comment:
      "Air fried at 180°C for 9 minutes in ceramic ramekins and the center was still gloriously molten.",
    helpful: 21,
  },
];

const USER_EXPERIENCES = [
  {
    id: "exp-1",
    badge: "Air Fryer Master",
    icon: "workspace_premium",
    earnedAt: "Earned Apr 2026",
    summary:
      "Published and tested 3+ quick air fryer & one-pan student meals with a 4.8+ community rating.",
    cookNote:
      "Tip: Preheating the air fryer basket for 2 minutes gives brioche French toast a crisp café-style crust.",
  },
  {
    id: "exp-2",
    badge: "5-Ingredient Minimalist",
    icon: "bolt",
    earnedAt: "Earned Mar 2026",
    summary:
      "Shared budget-friendly recipes that stay under $4 per serving using common dorm pantry staples.",
    cookNote:
      "Always keep toasted sesame oil, garlic powder, and soy sauce on hand to rescue leftover rice.",
  },
  {
    id: "exp-3",
    badge: "Helpful Campus Chef",
    icon: "favorite",
    earnedAt: "Earned Feb 2026",
    summary:
      "Received 40+ helpful votes across recipe reviews, spice-rack tips, and community Q&A threads.",
    cookNote:
      "Helping freshmen set up their first compact dorm spice station has been my favorite thread so far.",
  },
];

const USER_POSTS = [
  {
    id: "post-1",
    category: "Dorm Hacks",
    title: "My 8-jar magnetic spice setup for tiny dorm kitchens",
    excerpt:
      "Magnetic tins stuck right to the side of the mini fridge saved an entire shelf—here are the 8 spices I actually reach for every week.",
    likes: 34,
    replies: 12,
    postedAt: "3 days ago",
  },
  {
    id: "post-2",
    category: "Budget Meals",
    title: "Under-$15 Sunday meal prep checklist for finals week",
    excerpt:
      "One bag of frozen mixed veggies, jasmine rice, eggs, and garlic spaghetti cover 6 fast meals with almost zero cleanup.",
    likes: 27,
    replies: 8,
    postedAt: "1 week ago",
  },
];

const CATEGORY_OPTIONS = ["Dinner", "Breakfast", "Lunch", "Desserts", "Snacks"];

function loadSavedProfile(user) {
  if (!user) return {};
  try {
    const key = `cookconnect_profile_${user.id || user.email}`;
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function Profile() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const savedProfile = useMemo(() => loadSavedProfile(user), [user]);
  const displayName =
    savedProfile.fullName || user?.full_name || user?.name || "Manish Maharjan";
  const displayEmail =
    savedProfile.email || user?.email || "manish.m@campus.edu";
  const displayBio = savedProfile.bio || DEFAULT_BIO;
  const initial = displayName.trim().charAt(0).toUpperCase() || "M";

  const [recipes, setRecipes] = useState(SHOWCASE_RECIPES);
  const [activeTab, setActiveTab] = useState("recipes");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("recent");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  // Quick edit modal state
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    category: "Dinner",
    cook_time: "",
    description: "",
    status: "Published",
  });
  const [savingEdit, setSavingEdit] = useState(false);

  // Confirm delete modal state
  const [deletingRecipe, setDeletingRecipe] = useState(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  useEffect(() => {
    let ignore = false;
    getRecipes()
      .then((data) => {
        if (ignore || !Array.isArray(data)) return;
        const normalizedAuthor = displayName.trim().toLowerCase();
        const authored = data
          .filter(
            (item) =>
              item.author_name &&
              item.author_name.trim().toLowerCase() === normalizedAuthor,
          )
          .map((item) => ({
            id: `db-${item.id}`,
            dbId: item.id,
            detailId: item.id,
            title: item.title,
            category: item.category || "Dinner",
            cook_time: item.cook_time || "20 mins",
            tagLabel: "Community",
            tagIcon: "local_fire_department",
            rating: 4.9,
            status: "Published",
            description: item.description,
            image_url: item.image_url || "/images/recipe-pasta.png",
            created_at: item.created_at || new Date().toISOString(),
            isBackend: true,
          }));

        if (authored.length > 0) {
          setRecipes(() => {
            const authoredTitles = new Set(
              authored.map((r) => r.title.toLowerCase()),
            );
            const remainingShowcase = SHOWCASE_RECIPES.filter(
              (r) => !authoredTitles.has(r.title.toLowerCase()),
            );
            return [...authored, ...remainingShowcase];
          });
        }
      })
      .catch(() => {
        // Keep curated showcase recipes if API is temporarily unavailable
      });

    return () => {
      ignore = true;
    };
  }, [displayName]);

  const publishedCount = useMemo(
    () => recipes.filter((r) => r.status === "Published").length,
    [recipes],
  );
  const draftCount = useMemo(
    () => recipes.filter((r) => r.status === "Draft").length,
    [recipes],
  );

  const avgRating = useMemo(() => {
    if (recipes.length === 0) return "0.00";
    const total = recipes.reduce((sum, r) => sum + Number(r.rating || 4.8), 0);
    return (total / recipes.length).toFixed(2);
  }, [recipes]);

  const filteredRecipes = useMemo(() => {
    const list = recipes.filter((item) => {
      if (statusFilter === "Published") return item.status === "Published";
      if (statusFilter === "Drafts") return item.status === "Draft";
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "rating") {
        return Number(b.rating) - Number(a.rating);
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [recipes, statusFilter, sortBy]);

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  function openEditModal(recipe) {
    setError("");
    setFeedback("");
    setEditingRecipe(recipe);
    setEditForm({
      title: recipe.title,
      category: recipe.category,
      cook_time: recipe.cook_time,
      description: recipe.description,
      status: recipe.status,
    });
  }

  async function handleSaveEdit(event) {
    event.preventDefault();
    if (!editingRecipe) return;
    if (!editForm.title.trim() || !editForm.description.trim()) {
      setError("Recipe title and description cannot be empty.");
      return;
    }

    setSavingEdit(true);
    setError("");
    try {
      if (editingRecipe.isBackend && isAdmin && editingRecipe.dbId) {
        await updateRecipe(editingRecipe.dbId, {
          title: editForm.title.trim(),
          category: editForm.category,
          cook_time: editForm.cook_time.trim() || "15 mins",
          description: editForm.description.trim(),
          author_name: displayName,
          image_url: editingRecipe.image_url,
        });
      }

      setRecipes((prev) =>
        prev.map((item) =>
          item.id === editingRecipe.id
            ? {
                ...item,
                title: editForm.title.trim(),
                category: editForm.category,
                cook_time: editForm.cook_time.trim() || "15 mins",
                description: editForm.description.trim(),
                status: editForm.status,
              }
            : item,
        ),
      );
      setFeedback(`Updated "${editForm.title.trim()}".`);
      setEditingRecipe(null);
    } catch (err) {
      setError(err.message || "Could not update recipe.");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingRecipe) return;
    setDeletingBusy(true);
    setError("");
    try {
      if (deletingRecipe.isBackend && isAdmin && deletingRecipe.dbId) {
        await deleteRecipe(deletingRecipe.dbId);
      }
      setRecipes((prev) =>
        prev.filter((item) => item.id !== deletingRecipe.id),
      );
      setFeedback(`Removed "${deletingRecipe.title}" from your profile.`);
      setDeletingRecipe(null);
    } catch (err) {
      setError(err.message || "Could not delete recipe.");
    } finally {
      setDeletingBusy(false);
    }
  }

  const statusBadgeLabel =
    statusFilter === "All"
      ? draftCount === 0
        ? "All Published"
        : `${publishedCount} Published`
      : statusFilter === "Published"
        ? "Published Only"
        : "Saved Drafts";

  return (
    <div className="mx-auto my-6 w-full max-w-[1152px] px-4 sm:px-6 lg:px-0">
      <div className="flex flex-col gap-8 rounded-2xl bg-white p-5 sm:p-8">
        {/* Profile Header Card */}
        <section className="flex flex-col gap-6 rounded-xl border border-[#e9e7ef] bg-white p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              {/* Avatar with verification badge */}
              <div className="relative shrink-0">
                {savedProfile.avatarUrl ? (
                  <img
                    src={savedProfile.avatarUrl}
                    alt={displayName}
                    className="size-24 rounded-full border border-[#e3e1eb] object-cover"
                  />
                ) : (
                  <div className="flex size-24 items-center justify-center rounded-full bg-[#4a3fe5] font-display text-[30px] font-bold text-white">
                    {initial}
                  </div>
                )}
                <span
                  className="absolute top-2.5 -right-0.5 flex size-8 items-center justify-center rounded-full bg-white p-1 shadow-xs"
                  title={isAdmin ? "Platform Administrator" : "Verified Student"}
                >
                  <span className="flex size-6 items-center justify-center rounded-full bg-[#6863e5] text-white">
                    <span
                      className="material-icons text-[14px]"
                      aria-hidden="true"
                    >
                      {isAdmin ? "admin_panel_settings" : "school"}
                    </span>
                  </span>
                </span>
              </div>

              {/* Name, Email, Bio */}
              <div className="flex max-w-[576px] flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display text-2xl font-semibold text-[#1a1c1f]">
                    {displayName}
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#e3e1eb] bg-[#f3f3f7] px-2.5 py-0.5 text-xs font-medium text-[#4a3fe5]">
                    <span>
                      {isAdmin ? "Verified Admin" : "Verified Student"}
                    </span>
                    <span
                      className="material-icons text-[14px]"
                      aria-hidden="true"
                    >
                      verified
                    </span>
                  </span>
                </div>

                <p className="flex items-center gap-1.5 text-sm text-[#777587]">
                  <span
                    className="material-icons text-[16px]"
                    aria-hidden="true"
                  >
                    mail
                  </span>
                  <span>{displayEmail}</span>
                </p>

                <p className="mt-0.5 text-base leading-relaxed text-[#464555]">
                  {displayBio}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link
                to="/profile/edit"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#dddce8] bg-white px-5 text-sm font-medium text-[#4a3fe5] transition-colors hover:border-[#4a3fe5] hover:bg-[#f6f5ff]"
              >
                <span className="material-icons text-[18px]" aria-hidden="true">
                  edit
                </span>
                <span>Edit Profile</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#dddce8] bg-white px-5 text-sm font-medium text-[#ba1a1a] transition-colors hover:border-red-200 hover:bg-red-50"
              >
                <span className="material-icons text-[18px]" aria-hidden="true">
                  logout
                </span>
                <span>Log Out</span>
              </button>
            </div>
          </div>

          {/* Stats Strip */}
          <div className="flex flex-wrap items-center gap-6 border-t border-[#ededf1] pt-6 sm:gap-10">
            <div className="flex items-center gap-2">
              <span className="font-display text-xl font-semibold text-[#1a1c1f]">
                {publishedCount}
              </span>
              <span className="text-sm text-[#777587]">Recipes published</span>
            </div>

            <div
              className="hidden h-6 w-px bg-[#ededf1] sm:block"
              aria-hidden="true"
            />

            <div className="flex items-center gap-2">
              <span className="font-display text-xl font-semibold text-[#1a1c1f]">
                {avgRating}
              </span>
              <span className="inline-flex items-center gap-0.5 text-sm font-medium text-[#974400]">
                <span className="material-icons text-[18px]" aria-hidden="true">
                  star
                </span>
                <span>Avg Rating</span>
              </span>
            </div>

            <div
              className="hidden h-6 w-px bg-[#ededf1] sm:block"
              aria-hidden="true"
            />

            <div className="flex items-center gap-2">
              <span className="font-display text-xl font-semibold text-[#1a1c1f]">
                142
              </span>
              <span className="text-sm text-[#777587]">Community saves</span>
            </div>
          </div>
        </section>

        {/* Feedback / Error */}
        {feedback && <Alert variant="success">{feedback}</Alert>}
        {error && <Alert>{error}</Alert>}

        {/* Navigation Tabs */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#e9e7ef] md:flex-row md:items-center">
          <nav
            aria-label="Profile sections"
            className="flex items-center gap-6 overflow-x-auto sm:gap-8"
          >
            <button
              type="button"
              onClick={() => setActiveTab("recipes")}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 border-b-2 px-1 pb-3.5 text-sm transition-colors ${
                activeTab === "recipes"
                  ? "border-[#4a3fe5] font-medium text-[#4a3fe5]"
                  : "border-transparent font-medium text-[#464555] hover:text-[#1a1c1f]"
              }`}
            >
              <span className="material-icons text-[20px]" aria-hidden="true">
                restaurant_menu
              </span>
              <span>My Recipes</span>
              <span className="rounded-full bg-[#e2dfff] px-2 py-0.5 text-xs font-medium text-[#0f0069]">
                {recipes.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("reviews")}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 border-b-2 px-1 pb-3.5 text-sm transition-colors ${
                activeTab === "reviews"
                  ? "border-[#4a3fe5] font-medium text-[#4a3fe5]"
                  : "border-transparent font-medium text-[#464555] hover:text-[#1a1c1f]"
              }`}
            >
              <span className="material-icons text-[20px]" aria-hidden="true">
                rate_review
              </span>
              <span>My Reviews</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("experiences")}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 border-b-2 px-1 pb-3.5 text-sm transition-colors ${
                activeTab === "experiences"
                  ? "border-[#4a3fe5] font-medium text-[#4a3fe5]"
                  : "border-transparent font-medium text-[#464555] hover:text-[#1a1c1f]"
              }`}
            >
              <span className="material-icons text-[20px]" aria-hidden="true">
                workspace_premium
              </span>
              <span>My Experiences</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("posts")}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 border-b-2 px-1 pb-3.5 text-sm transition-colors ${
                activeTab === "posts"
                  ? "border-[#4a3fe5] font-medium text-[#4a3fe5]"
                  : "border-transparent font-medium text-[#464555] hover:text-[#1a1c1f]"
              }`}
            >
              <span className="material-icons text-[20px]" aria-hidden="true">
                forum
              </span>
              <span>My Community Posts</span>
            </button>
          </nav>

          {activeTab === "recipes" && (
            <button
              type="button"
              onClick={() =>
                setSortBy((prev) => (prev === "recent" ? "rating" : "recent"))
              }
              className="inline-flex cursor-pointer items-center gap-1.5 self-start pb-2.5 text-xs font-medium text-[#777587] transition-colors hover:text-[#4a3fe5] md:self-auto"
            >
              <span className="material-icons text-[16px]" aria-hidden="true">
                sort
              </span>
              <span>
                {sortBy === "recent"
                  ? "Sorted by Most Recent"
                  : "Sorted by Highest Rated"}
              </span>
            </button>
          )}
        </div>

        {/* Tab 1: My Recipes */}
        {activeTab === "recipes" && (
          <div className="flex flex-col gap-6">
            {/* Section Header + Status Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <h2 className="font-display text-xl font-semibold text-[#1a1c1f]">
                  My Recipes ({filteredRecipes.length})
                </h2>
                <span className="rounded-md bg-[#ededf1] px-2 py-0.5 text-xs font-medium text-[#777587]">
                  {statusBadgeLabel}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[
                  { key: "All", label: "All Status" },
                  { key: "Published", label: `Published (${publishedCount})` },
                  { key: "Drafts", label: `Drafts (${draftCount})` },
                ].map((pill) => {
                  const active = statusFilter === pill.key;
                  return (
                    <button
                      key={pill.key}
                      type="button"
                      onClick={() => setStatusFilter(pill.key)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        active
                          ? "bg-[#645cff] text-white"
                          : "border border-[#e3e1eb] bg-white text-[#464555] hover:border-[#645cff] hover:text-[#4a3fe5]"
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recipe Cards Grid */}
            {filteredRecipes.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-[#e3e1eb] bg-[#f9f9fb] px-6 py-12 text-center">
                <span
                  className="material-icons text-[36px] text-[#777587]"
                  aria-hidden="true"
                >
                  menu_book
                </span>
                <p className="mt-2 font-display text-base font-semibold text-[#1a1c1f]">
                  No recipes in this filter yet
                </p>
                <p className="mt-1 text-sm text-[#777587]">
                  Switch status filters or publish a new dish to see it here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredRecipes.map((recipe) => (
                  <article
                    key={recipe.id}
                    className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#e3e1eb] bg-white transition-shadow hover:shadow-md"
                  >
                    <div className="flex flex-col">
                      {/* Card Image */}
                      <div className="relative h-48 w-full overflow-hidden bg-[#ededf1]">
                        <img
                          src={recipe.image_url}
                          alt={recipe.title}
                          className="size-full object-cover transition-transform duration-300 hover:scale-105"
                        />
                        {recipe.status === "Draft" && (
                          <span className="absolute top-3 left-3 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                            Draft
                          </span>
                        )}
                        <div className="absolute top-3 right-3 flex items-center gap-1.5">
                          <span className="rounded-full border border-[#e9e7ef] bg-white/95 px-2.5 py-0.5 text-xs font-medium text-[#4a3fe5]">
                            {recipe.category}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#e9e7ef] bg-white/95 px-2 py-0.5 text-xs font-medium text-[#974400]">
                            <span
                              className="material-icons text-[14px]"
                              aria-hidden="true"
                            >
                              star
                            </span>
                            <span>{Number(recipe.rating).toFixed(1)}</span>
                          </span>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="flex flex-col gap-2 p-5">
                        <div className="flex items-center gap-2.5 text-sm text-[#777587]">
                          <span className="inline-flex items-center gap-1">
                            <span
                              className="material-icons text-[16px]"
                              aria-hidden="true"
                            >
                              timer
                            </span>
                            <span>{recipe.cook_time}</span>
                          </span>
                          <span aria-hidden="true">&bull;</span>
                          <span className="inline-flex items-center gap-1">
                            <span
                              className="material-icons text-[16px]"
                              aria-hidden="true"
                            >
                              {recipe.tagIcon || "local_fire_department"}
                            </span>
                            <span>{recipe.tagLabel || "Easy Prep"}</span>
                          </span>
                        </div>

                        <h3 className="font-display text-xl font-semibold leading-snug text-[#1a1c1f]">
                          {recipe.title}
                        </h3>

                        <p className="line-clamp-3 text-sm leading-relaxed text-[#464555]">
                          {recipe.description}
                        </p>
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="flex items-center justify-between border-t border-[#eeedf3] bg-[#f9f9fb] px-4 py-3">
                      <Link
                        to={`/recipes/${recipe.detailId || 1}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-[#4a3fe5] transition-colors hover:bg-[#eeecff]"
                      >
                        <span
                          className="material-icons text-[18px]"
                          aria-hidden="true"
                        >
                          visibility
                        </span>
                        <span>View</span>
                      </Link>
                      <div
                        className="h-5 w-px bg-[#e3e1eb]"
                        aria-hidden="true"
                      />
                      <button
                        type="button"
                        onClick={() => openEditModal(recipe)}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-[#464555] transition-colors hover:bg-[#ededf1] hover:text-[#1a1c1f]"
                      >
                        <span
                          className="material-icons text-[18px]"
                          aria-hidden="true"
                        >
                          edit
                        </span>
                        <span>Edit</span>
                      </button>
                      <div
                        className="h-5 w-px bg-[#e3e1eb]"
                        aria-hidden="true"
                      />
                      <button
                        type="button"
                        onClick={() => setDeletingRecipe(recipe)}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-[#ba1a1a] transition-colors hover:bg-red-50"
                      >
                        <span
                          className="material-icons text-[18px]"
                          aria-hidden="true"
                        >
                          delete
                        </span>
                        <span>Delete</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Bottom Create Recipe CTA Card */}
            <div className="flex flex-col items-center gap-4 rounded-xl border-[1.6px] border-dashed border-[#dddce8] bg-white px-6 py-8 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-[#eeecff] text-[#4a3fe5]">
                <span className="material-icons text-[24px]" aria-hidden="true">
                  post_add
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-display text-base font-semibold text-[#1a1c1f]">
                  Have another dorm-friendly masterpiece?
                </h3>
                <p className="text-sm text-[#777587]">
                  Share your easy 5-ingredient recipes and air fryer hacks with
                  over 15,000 university students.
                </p>
              </div>
              <Link
                to="/recipes/new"
                className="inline-flex items-center gap-2 rounded-lg border border-[#645cff] bg-white px-4 py-2 text-sm font-medium text-[#4a3fe5] transition-colors hover:bg-[#f6f5ff]"
              >
                <span className="material-icons text-[18px]" aria-hidden="true">
                  add_circle
                </span>
                <span>Create New Recipe</span>
              </Link>
            </div>
          </div>
        )}

        {/* Tab 2: My Reviews */}
        {activeTab === "reviews" && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#1a1c1f]">
                My Reviews ({USER_REVIEWS.length})
              </h2>
              <Link
                to="/recipes"
                className="text-sm font-medium text-[#4a3fe5] hover:underline"
              >
                Browse more recipes &rarr;
              </Link>
            </div>

            <div className="grid gap-4">
              {USER_REVIEWS.map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col gap-3 rounded-xl border border-[#e3e1eb] bg-white p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      to={`/recipes/${review.recipeId}`}
                      className="font-display text-lg font-semibold text-[#1a1c1f] transition-colors hover:text-[#4a3fe5]"
                    >
                      {review.recipeTitle}
                    </Link>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-0.5 text-[#974400]">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <span
                            key={idx}
                            className="material-icons text-[16px]"
                            aria-hidden="true"
                          >
                            {idx < review.rating ? "star" : "star_border"}
                          </span>
                        ))}
                      </span>
                      <span className="text-xs text-[#777587]">
                        {review.date}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-[#464555]">
                    {review.comment}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#777587]">
                    <span
                      className="material-icons text-[15px] text-[#4a3fe5]"
                      aria-hidden="true"
                    >
                      thumb_up
                    </span>
                    <span>{review.helpful} students found this helpful</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: My Experiences */}
        {activeTab === "experiences" && (
          <div className="flex flex-col gap-4">
            <h2 className="font-display text-xl font-semibold text-[#1a1c1f]">
              Cooking Milestones & Kitchen Notes
            </h2>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {USER_EXPERIENCES.map((exp) => (
                <article
                  key={exp.id}
                  className="flex flex-col gap-3 rounded-xl border border-[#e3e1eb] bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-10 items-center justify-center rounded-full bg-[#eeecff] text-[#4a3fe5]">
                      <span
                        className="material-icons text-[20px]"
                        aria-hidden="true"
                      >
                        {exp.icon}
                      </span>
                    </span>
                    <span className="rounded-full bg-[#f3f3f7] px-2.5 py-0.5 text-xs font-medium text-[#777587]">
                      {exp.earnedAt}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#1a1c1f]">
                    {exp.badge}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#464555]">
                    {exp.summary}
                  </p>
                  <div className="mt-auto rounded-lg bg-[#f9f9fb] p-3 text-xs leading-relaxed text-[#464555]">
                    <span className="font-semibold text-[#4a3fe5]">
                      Chef Note:{" "}
                    </span>
                    {exp.cookNote}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: My Community Posts */}
        {activeTab === "posts" && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-[#1a1c1f]">
                My Community Posts ({USER_POSTS.length})
              </h2>
              <Link
                to="/community"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#645cff] bg-white px-3.5 py-1.5 text-sm font-medium text-[#4a3fe5] transition-colors hover:bg-[#f6f5ff]"
              >
                <span className="material-icons text-[16px]" aria-hidden="true">
                  forum
                </span>
                <span>Open Community</span>
              </Link>
            </div>

            <div className="grid gap-4">
              {USER_POSTS.map((post) => (
                <article
                  key={post.id}
                  className="flex flex-col gap-2.5 rounded-xl border border-[#e3e1eb] bg-white p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#eeecff] px-2.5 py-0.5 text-xs font-medium text-[#4a3fe5]">
                      {post.category}
                    </span>
                    <span className="text-xs text-[#777587]">
                      {post.postedAt}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#1a1c1f]">
                    {post.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#464555]">
                    {post.excerpt}
                  </p>
                  <div className="flex items-center gap-5 pt-1 text-xs font-medium text-[#777587]">
                    <span className="inline-flex items-center gap-1">
                      <span
                        className="material-icons text-[16px] text-[#4a3fe5]"
                        aria-hidden="true"
                      >
                        favorite
                      </span>
                      <span>{post.likes} likes</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span
                        className="material-icons text-[16px]"
                        aria-hidden="true"
                      >
                        chat_bubble_outline
                      </span>
                      <span>{post.replies} replies</span>
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Quick Edit Recipe Modal */}
      {editingRecipe && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-recipe-title"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#eeedf3] pb-4">
              <h3
                id="edit-recipe-title"
                className="font-display text-lg font-semibold text-[#1a1c1f]"
              >
                Edit Recipe
              </h3>
              <button
                type="button"
                onClick={() => setEditingRecipe(null)}
                className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[#777587] hover:bg-[#f3f3f7]"
                aria-label="Close edit modal"
              >
                <span className="material-icons text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 flex flex-col gap-4">
              <div>
                <label
                  htmlFor="profile-edit-title"
                  className="block text-sm font-medium text-[#1a1c1f]"
                >
                  Recipe Title
                </label>
                <input
                  id="profile-edit-title"
                  type="text"
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#dddce8] px-3.5 py-2.5 text-sm text-[#1a1c1f] focus:border-[#645cff] focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="profile-edit-category"
                    className="block text-sm font-medium text-[#1a1c1f]"
                  >
                    Category
                  </label>
                  <select
                    id="profile-edit-category"
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#dddce8] bg-white px-3 py-2.5 text-sm text-[#1a1c1f] focus:border-[#645cff] focus:outline-none"
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="profile-edit-time"
                    className="block text-sm font-medium text-[#1a1c1f]"
                  >
                    Prep Time
                  </label>
                  <input
                    id="profile-edit-time"
                    type="text"
                    value={editForm.cook_time}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        cook_time: e.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#dddce8] px-3 py-2.5 text-sm text-[#1a1c1f] focus:border-[#645cff] focus:outline-none"
                    placeholder="15 mins"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-edit-status"
                    className="block text-sm font-medium text-[#1a1c1f]"
                  >
                    Status
                  </label>
                  <select
                    id="profile-edit-status"
                    value={editForm.status}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        status: e.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#dddce8] bg-white px-3 py-2.5 text-sm text-[#1a1c1f] focus:border-[#645cff] focus:outline-none"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-edit-desc"
                  className="block text-sm font-medium text-[#1a1c1f]"
                >
                  Short Description
                </label>
                <textarea
                  id="profile-edit-desc"
                  rows={3}
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#dddce8] px-3.5 py-2.5 text-sm text-[#1a1c1f] focus:border-[#645cff] focus:outline-none"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-[#eeedf3] pt-4">
                <button
                  type="button"
                  onClick={() => setEditingRecipe(null)}
                  className="cursor-pointer rounded-lg border border-[#dddce8] bg-white px-4 py-2 text-sm font-medium text-[#464555] hover:bg-[#f3f3f7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="cursor-pointer rounded-lg bg-[#645cff] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4a3fe5] disabled:opacity-60"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Recipe Modal */}
      {deletingRecipe && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-recipe-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-[#ba1a1a]">
                <span className="material-icons text-[22px]" aria-hidden="true">
                  delete_outline
                </span>
              </span>
              <div>
                <h3
                  id="delete-recipe-title"
                  className="font-display text-lg font-semibold text-[#1a1c1f]"
                >
                  Delete Recipe?
                </h3>
                <p className="mt-1 text-sm text-[#464555]">
                  Are you sure you want to remove{" "}
                  <span className="font-semibold text-[#1a1c1f]">
                    {deletingRecipe.title}
                  </span>{" "}
                  from your profile? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingRecipe(null)}
                className="cursor-pointer rounded-lg border border-[#dddce8] bg-white px-4 py-2 text-sm font-medium text-[#464555] hover:bg-[#f3f3f7]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingBusy}
                onClick={handleConfirmDelete}
                className="cursor-pointer rounded-lg bg-[#ba1a1a] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-60"
              >
                {deletingBusy ? "Deleting..." : "Delete Recipe"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
