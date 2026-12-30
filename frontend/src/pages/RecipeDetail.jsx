import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";
import {
  addRecipeReview,
  deleteRecipeReview,
  getRecipeById,
  getRecipeReviews,
  getRecipes,
} from "../api/recipes";
import { uploadUrl } from "../utils/urls";

const DEFAULT_INGREDIENTS = [
  { baseQty: 8, unit: "oz", name: "Main base (pasta, rice, or grains)" },
  { baseQty: 2, unit: "cups", name: "Vegetable broth or liquid base" },
  { baseQty: 3, unit: "cloves", name: "Garlic, finely minced" },
  { baseQty: 2, unit: "tbsp", name: "Olive oil or butter" },
  { baseQty: 1, unit: "cup", name: "Fresh greens or seasonal veggies" },
  { baseQty: 0.5, unit: "tsp", name: "Red pepper flakes, salt & black pepper" },
];

const DEFAULT_STEPS = [
  {
    id: 1,
    title: "Prep & Sauté Aromatics",
    text: "Heat olive oil in a wide skillet or pot over medium heat. Add minced garlic and seasoning, sautéing gently for 60 seconds until fragrant.",
  },
  {
    id: 2,
    title: "Combine Main Ingredients",
    text: "Add the main base ingredients and broth or sauce. Stir well so everything is evenly coated and distributed in the pan.",
  },
  {
    id: 3,
    title: "Simmer Until Tender",
    text: "Bring to a gentle boil, reduce heat to medium-low, cover, and cook until tender—stirring occasionally to prevent sticking.",
  },
  {
    id: 4,
    title: "Fold in Fresh Add-Ins",
    text: "Lower the heat and fold in your fresh greens, herbs, or creamy finishing touches until warmed through and velvety.",
  },
  {
    id: 5,
    title: "Garnish & Serve Warm",
    text: "Remove from heat, taste and adjust salt and pepper, then dish up directly from the pan and enjoy warm!",
  },
];

function formatQty(baseQty, servings) {
  const scaled = (baseQty * servings) / 2;
  return Number.isInteger(scaled) ? String(scaled) : scaled.toFixed(1);
}

function getInitials(name = "Chef") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "CC";
}

function formatLongDate(dateString) {
  if (!dateString) return "Recently";
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function RecipeDetail() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [servings, setServings] = useState(2);
  const [checkedSteps, setCheckedSteps] = useState({});
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedIngredients, setCopiedIngredients] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [newRating, setNewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");

  useEffect(() => {
    let ignore = false;
    Promise.all([getRecipeById(id), getRecipes(), getRecipeReviews(id)])
      .then(([recipeData, allRecipes, reviewsData]) => {
        if (ignore) return;
        setRecipe(recipeData);
        const others = (Array.isArray(allRecipes) ? allRecipes : [])
          .filter((item) => String(item.id) !== String(id))
          .slice(0, 3);
        setRelated(others);
        setReviews(Array.isArray(reviewsData) ? reviewsData : []);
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
  }, [id]);

  function toggleStep(stepId) {
    setCheckedSteps((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
  }

  function toggleIngredient(name) {
    setCheckedIngredients((prev) => ({ ...prev, [name]: !prev[name] }));
  }

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts
    }
  }

  async function handleCopyIngredients() {
    const text = DEFAULT_INGREDIENTS.map(
      (ing) => `- ${formatQty(ing.baseQty, servings)} ${ing.unit} ${ing.name}`,
    ).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIngredients(true);
      setTimeout(() => setCopiedIngredients(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  async function handlePostReview(e) {
    e.preventDefault();
    if (!reviewText.trim()) return;
    setReviewError("");
    setReviewSubmitting(true);
    try {
      const created = await addRecipeReview(id, {
        rating: newRating,
        text: reviewText.trim(),
      });
      setReviews((prev) => [created, ...prev]);
      setReviewText("");
      setNewRating(5);
    } catch (err) {
      setReviewError(err.message || "Could not post review.");
    } finally {
      setReviewSubmitting(false);
    }
  }

  async function handleDeleteReview(reviewId) {
    setReviewError("");
    try {
      await deleteRecipeReview(id, reviewId);
      setReviews((prev) => prev.filter((item) => item.id !== reviewId));
    } catch (err) {
      setReviewError(err.message || "Could not delete review.");
    }
  }

  if (loading) {
    return (
      <div className="mx-auto my-8 w-full max-w-[1280px] px-4 sm:px-6 lg:px-0">
        <div className="rounded-2xl bg-white p-10 text-center text-sm text-[#464555]">
          Loading recipe details...
        </div>
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="mx-auto my-8 w-full max-w-[1280px] px-4 sm:px-6 lg:px-0">
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-white p-10 text-center">
          <Alert>{error || "Recipe not found."}</Alert>
          <Button as={Link} to="/recipes">
            Back to All Recipes
          </Button>
        </div>
      </div>
    );
  }

  const authorName = recipe.author_name || "CookConnect Chef";

  return (
    <div className="mx-auto my-6 w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1760px]">
      <div className="flex flex-col gap-6 rounded-2xl bg-white p-5 sm:p-8">
        {/* Top Breadcrumb Bar */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center justify-between gap-3 text-sm"
        >
          <div className="flex flex-wrap items-center gap-2 text-[#5e6166]">
            <Link to="/" className="hover:text-brand-600">
              Home
            </Link>
            <span className="text-[#c7c4d8]">/</span>
            <Link
              to="/recipes"
              className="font-medium text-brand-600 hover:text-brand-700"
            >
              Recipes
            </Link>
            <span className="text-[#c7c4d8]">/</span>
            <span>{recipe.category}</span>
            <span className="text-[#c7c4d8]">/</span>
            <span className="font-medium text-[#1a1c1f]">{recipe.title}</span>
          </div>

          <Link
            to="/recipes"
            className="inline-flex items-center gap-1 font-display text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            <span className="material-icons text-[16px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to All Recipes</span>
          </Link>
        </nav>

        {/* Recipe Summary Header Card */}
        <section className="flex flex-col gap-5 rounded-2xl border border-[#e5e5ea] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#eeecff] px-3 py-0.5 text-xs font-medium text-brand-600">
              {recipe.category}
            </span>
            <span className="rounded-full bg-[#f3f3f7] px-3 py-0.5 text-xs font-medium text-[#5e6166]">
              Quick &amp; Easy
            </span>
            <span className="rounded-full border border-[#bbf7d0] bg-[#f0fdf4] px-3 py-0.5 text-xs font-medium text-[#15803d]">
              Home Friendly
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#1a1c1f] sm:text-4xl">
              {recipe.title}
            </h1>
            <p className="max-w-3xl text-base leading-relaxed text-[#5e6166] sm:text-lg">
              {recipe.description}
            </p>
          </div>

          <div className="flex flex-col justify-between gap-4 border-t border-[#e5e5ea] pt-5 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#e5e5ea] bg-[#f3f3f7] font-display text-sm font-bold text-brand-600">
                  {getInitials(authorName)}
                </span>
                <div>
                  <p className="font-display text-sm font-bold text-[#1a1c1f]">
                    {authorName}
                  </p>
                  <p className="text-xs text-[#8a8d93]">
                    Shared on {formatLongDate(recipe.created_at)}
                  </p>
                </div>
              </div>

              <div className="hidden h-6 w-px bg-[#e5e5ea] sm:block" />

              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#fdeba1] bg-[#fffbeb] px-3 py-1 text-xs">
                <span
                  className="material-icons text-[16px] text-[#f59e0b]"
                  aria-hidden="true"
                >
                  star
                </span>
                <span className="font-bold text-[#1a1c1f]">4.9</span>
                <span className="text-[#5e6166]">
                  ({reviews.length} reviews)
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {(isAdmin || (Boolean(user?.id) && recipe.user_id === user.id)) && (
                <Link
                  to={`/recipes/${recipe.id}/edit`}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-brand-600 bg-white px-4 font-display text-sm font-semibold text-brand-700 transition-colors hover:bg-[#f6f5ff]"
                >
                  <span
                    className="material-icons text-[18px]"
                    aria-hidden="true"
                  >
                    edit
                  </span>
                  <span>Edit Recipe</span>
                </Link>
              )}

              <Link
                to="/community?tab=experiences"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#e5e5ea] bg-[#faf9f6] px-4 font-display text-sm font-semibold text-[#1a1c1f] transition-colors hover:border-brand-600 hover:text-brand-700"
              >
                <span
                  className="material-icons text-[18px]"
                  aria-hidden="true"
                >
                  photo_camera
                </span>
                <span>I Made This!</span>
              </Link>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex h-10 w-fit cursor-pointer items-center gap-1.5 rounded-xl border border-[#e5e5ea] bg-white px-4 font-display text-sm font-semibold text-[#1a1c1f] transition-colors hover:bg-[#f3f3f7]"
              >
                <span
                  className="material-icons text-[18px]"
                  aria-hidden="true"
                >
                  {copiedLink ? "check" : "share"}
                </span>
                <span>{copiedLink ? "Link Copied!" : "Share"}</span>
              </button>
            </div>
          </div>
        </section>

        {/* 5 Quick Recipe Stats */}
        <section className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl border border-[#e5e5ea] bg-white p-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#eeecff] text-brand-600">
              <span className="material-icons text-[20px]" aria-hidden="true">
                timer
              </span>
            </span>
            <div>
              <p className="text-xs font-medium text-[#8a8d93]">Prep Time</p>
              <p className="font-display text-sm font-bold text-[#1a1c1f]">
                10 mins
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#e5e5ea] bg-white p-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#fff7ed] text-[#ea580c]">
              <span className="material-icons text-[20px]" aria-hidden="true">
                local_fire_department
              </span>
            </span>
            <div>
              <p className="text-xs font-medium text-[#8a8d93]">Cook Time</p>
              <p className="font-display text-sm font-bold text-[#1a1c1f]">
                {recipe.cook_time}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#e5e5ea] bg-white p-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#f3f3f7] text-brand-600">
              <span className="material-icons text-[20px]" aria-hidden="true">
                schedule
              </span>
            </span>
            <div>
              <p className="text-xs font-medium text-[#8a8d93]">Total Time</p>
              <p className="font-display text-sm font-bold text-[#1a1c1f]">
                {recipe.cook_time}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#e5e5ea] bg-white p-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#2563eb]">
              <span className="material-icons text-[20px]" aria-hidden="true">
                restaurant
              </span>
            </span>
            <div>
              <p className="text-xs font-medium text-[#8a8d93]">Servings</p>
              <p className="font-display text-sm font-bold text-[#1a1c1f]">
                {servings} {servings === 1 ? "portion" : "portions"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#e5e5ea] bg-white p-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#ecfdf5] text-[#059669]">
              <span className="material-icons text-[20px]" aria-hidden="true">
                eco
              </span>
            </span>
            <div>
              <p className="text-xs font-medium text-[#8a8d93]">Difficulty</p>
              <p className="font-display text-sm font-bold text-[#1a1c1f]">
                Easy
              </p>
            </div>
          </div>
        </section>

        {/* Full-Width Hero Dish Photo */}
        <section className="relative h-64 overflow-hidden rounded-2xl bg-[#ededf1] sm:h-80 lg:h-[380px]">
          <img
            src={uploadUrl(recipe.image_url) || "/images/recipe-pasta.png"}
            alt={recipe.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
          <div className="absolute right-6 bottom-6 left-6 flex flex-col gap-2 text-white">
            <span className="w-fit rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold">
              Featured Community Pick
            </span>
            <h2 className="font-display text-xl font-bold sm:text-2xl">
              {recipe.title}
            </h2>
            <p className="max-w-2xl text-xs text-white/90 sm:text-sm">
              {recipe.description}
            </p>
          </div>
        </section>

        {/* Step-by-Step Instructions + Ingredients Sidebar */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_380px]">
          {/* Left: Step-by-Step Instructions */}
          <section className="flex flex-col gap-5 rounded-2xl border border-[#e5e5ea] bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold text-[#1a1c1f]">
                  Step-by-Step Instructions
                </h2>
                <p className="text-xs text-[#8a8d93]">
                  Tap each step to check it off as you cook
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCheckedSteps({})}
                className="cursor-pointer text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                Reset Checks
              </button>
            </div>

            <ol className="flex flex-col gap-3.5">
              {DEFAULT_STEPS.map((step) => {
                const done = Boolean(checkedSteps[step.id]);
                return (
                  <li
                    key={step.id}
                    onClick={() => toggleStep(step.id)}
                    className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-colors ${
                      done
                        ? "border-brand-100 bg-[#f9f9fd] opacity-75"
                        : "border-[#e5e5ea] bg-white hover:border-[#c7c4d8]"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        done
                          ? "bg-brand-600 text-white"
                          : "bg-brand-100 text-brand-700"
                      }`}
                    >
                      {done ? (
                        <span
                          className="material-icons text-[16px]"
                          aria-hidden="true"
                        >
                          check
                        </span>
                      ) : (
                        step.id
                      )}
                    </span>
                    <div className="flex flex-col gap-1">
                      <h3
                        className={`font-display text-sm font-bold ${
                          done
                            ? "text-[#777587] line-through"
                            : "text-[#1a1c1f]"
                        }`}
                      >
                        {step.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#464555]">
                        {step.text}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Right: Ingredients & Home Chef Hack */}
          <aside className="flex flex-col gap-5">
            <div className="flex flex-col gap-4 rounded-2xl border border-[#e5e5ea] bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-[#1a1c1f]">
                  Ingredients
                </h2>
                <div className="inline-flex items-center gap-2 rounded-lg border border-[#e5e5ea] bg-[#f9f9fd] px-2 py-1 text-xs font-semibold text-[#1a1c1f]">
                  <button
                    type="button"
                    aria-label="Decrease servings"
                    onClick={() => setServings((s) => Math.max(1, s - 1))}
                    className="flex size-6 cursor-pointer items-center justify-center rounded hover:bg-[#e8e8ec]"
                  >
                    -
                  </button>
                  <span>{servings} servings</span>
                  <button
                    type="button"
                    aria-label="Increase servings"
                    onClick={() => setServings((s) => Math.min(12, s + 1))}
                    className="flex size-6 cursor-pointer items-center justify-center rounded hover:bg-[#e8e8ec]"
                  >
                    +
                  </button>
                </div>
              </div>

              <p className="text-xs text-[#8a8d93]">
                Tap to cross off as you prepare or shop
              </p>

              <ul className="flex flex-col gap-2.5">
                {DEFAULT_INGREDIENTS.map((ing) => {
                  const checked = Boolean(checkedIngredients[ing.name]);
                  return (
                    <li key={ing.name}>
                      <label className="flex cursor-pointer items-start gap-2.5 text-sm">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleIngredient(ing.name)}
                          className="mt-0.5 size-4 rounded accent-brand-600"
                        />
                        <span
                          className={
                            checked
                              ? "text-[#8a8d93] line-through"
                              : "text-[#1a1c1f]"
                          }
                        >
                          <strong>
                            {formatQty(ing.baseQty, servings)} {ing.unit}
                          </strong>{" "}
                          {ing.name}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>

              <button
                type="button"
                onClick={handleCopyIngredients}
                className="mt-2 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#c7c4d8] bg-[#f9f9fd] text-xs font-semibold text-[#1a1c1f] transition-colors hover:bg-[#f0efff] hover:text-brand-700"
              >
                <span className="material-icons text-[16px]" aria-hidden="true">
                  {copiedIngredients ? "check" : "content_copy"}
                </span>
                <span>
                  {copiedIngredients
                    ? "Copied to Clipboard!"
                    : "Copy Ingredients to Clipboard"}
                </span>
              </button>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-[#dddce8] bg-[#f4f3ff] p-5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
                <span className="material-icons text-[18px]" aria-hidden="true">
                  lightbulb
                </span>
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-display text-sm font-bold text-[#1a1c1f]">
                  Home Chef Hack
                </h3>
                <p className="text-xs leading-relaxed text-[#464555]">
                  No heavy cream in the fridge? Swap in 2 tablespoons of plain
                  cream cheese or Greek yogurt off the heat for that same
                  velvety texture on a budget.
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* Recipe Reviews & Notes */}
        <section className="flex flex-col gap-5 rounded-2xl border border-[#e5e5ea] bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-[#1a1c1f]">
                Recipe Reviews &amp; Notes
              </h2>
              <p className="text-xs text-[#8a8d93]">
                Tips and modifications from community cooks who tried this dish
              </p>
            </div>
            <span className="rounded-full border border-[#e5e5ea] bg-[#f9f9fd] px-3 py-1 text-xs font-semibold text-[#464555]">
              {reviews.length} Notes
            </span>
          </div>

          {/* Add Review Form */}
          <form
            onSubmit={handlePostReview}
            className="flex flex-col gap-3 rounded-xl border border-[#e5e5ea] bg-[#f9f9fd] p-4 sm:p-5"
          >
            <p className="font-display text-sm font-semibold text-[#1a1c1f]">
              Tried this recipe? Leave a tip or review
            </p>
            <div className="flex items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-[#464555]">
                Your Rating:
              </span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setNewRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="cursor-pointer text-lg leading-none"
                >
                  <span
                    className={
                      star <= newRating ? "text-[#f59e0b]" : "text-[#d2d0e0]"
                    }
                  >
                    ★
                  </span>
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Share your experience (e.g. cooking tips, ingredient tweaks, leftovers advice)..."
              className="w-full rounded-lg border border-[#c7c4d8] bg-white p-3 text-base text-[#1a1c1f] outline-none placeholder:text-[#8c8d8f] focus:border-brand-600 focus:ring-2 focus:ring-brand-100 sm:text-sm"
            />
            {reviewError && <Alert>{reviewError}</Alert>}
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={reviewSubmitting}
                className="min-h-10 px-5 text-xs"
              >
                {reviewSubmitting ? "Posting..." : "Post Review"}
              </Button>
            </div>
          </form>

          {/* Review List */}
          <div className="flex flex-col gap-3">
            {reviews.length === 0 ? (
              <p className="rounded-xl border border-[#e5e5ea] bg-[#f9f9fd] p-6 text-center text-sm text-[#777587]">
                No reviews yet. Be the first home cook to share how this recipe
                turned out!
              </p>
            ) : (
              reviews.map((review) => {
                const author = review.author_name || "Community Cook";
                const canDelete =
                  isAdmin || (user?.id && review.user_id === user.id);
                return (
                  <article
                    key={review.id}
                    className="flex flex-col gap-2 rounded-xl border border-[#e5e5ea] bg-white p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <Avatar
                          user={{
                            full_name: author,
                            avatar_path: review.avatar_path,
                          }}
                          size="sm"
                        />
                        <div>
                          <p className="font-display text-sm font-semibold text-[#1a1c1f]">
                            {author}
                          </p>
                          <p className="text-xs text-[#8a8d93]">
                            {formatLongDate(review.created_at)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-[#f59e0b]">
                          {"★".repeat(review.rating)}
                        </span>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(review.id)}
                            className="cursor-pointer text-xs font-medium text-[#ba1a1a] hover:underline"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed text-[#464555]">
                      {review.text}
                    </p>
                  </article>
                );
              })
            )}
          </div>
        </section>

        {/* Related Recipes */}
        {related.length > 0 && (
          <section className="flex flex-col gap-4 pt-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold text-[#1a1c1f]">
                  More Quick Community Meals
                </h2>
                <p className="text-xs text-[#8a8d93]">
                  Budget-friendly recipes shared by fellow users
                </p>
              </div>
              <Link
                to="/recipes"
                className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
              >
                <span>View All</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/recipes/${item.id}`}
                  className="group overflow-hidden rounded-xl border border-[#e5e5ea] bg-white transition-shadow hover:shadow-md"
                >
                  <div className="h-36 w-full overflow-hidden bg-[#ededf1]">
                    <img
                      src={uploadUrl(item.image_url) || "/images/recipe-pasta.png"}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-col gap-1 p-4">
                    <span className="text-xs font-medium text-brand-600">
                      {item.category}
                    </span>
                    <h3 className="font-display text-sm font-bold text-[#1a1c1f] group-hover:text-brand-600">
                      {item.title}
                    </h3>
                    <div className="mt-1 flex items-center justify-between text-xs text-[#777587]">
                      <span>{item.cook_time}</span>
                      <span className="font-medium text-[#1a1c1f]">
                        <span className="text-[#f59e0b]">★</span> 4.8
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
