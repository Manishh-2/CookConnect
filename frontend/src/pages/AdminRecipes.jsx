import { useEffect, useMemo, useState } from "react";
import Alert from "../components/ui/Alert";
import RecipeForm from "../components/recipes/RecipeForm";
import { useDebounce } from "../hooks/useDebounce";
import { RECIPE_CATEGORIES } from "../utils/validators";
import { uploadUrl } from "../utils/urls";
import {
  createRecipe,
  deleteRecipe,
  getRecipes,
  updateRecipe,
} from "../api/recipes";

const PAGE_SIZE = 8;

const DEFAULT_INGREDIENTS = [
  { name: "Main base ingredient", amount: "250g" },
  { name: "Fresh garlic (minced)", amount: "3 cloves" },
  { name: "Olive oil or butter", amount: "2 tbsp" },
  { name: "Fresh herbs & seasoning", amount: "To taste" },
];

const DEFAULT_STEPS = [
  "Prep and measure all ingredients cleanly before turning on the heat.",
  "Cook aromatics gently over medium heat until fragrant, then combine main ingredients.",
  "Simmer until tender, adjust seasoning to taste, and serve warm.",
];

const DEFAULT_REVIEWS = [
  {
    id: 1,
    author: "Elena Rostova",
    rating: 5,
    timeAgo: "2 days ago",
    text: "Made this on a busy Tuesday night and everyone loved it. Super quick cleanup!",
  },
  {
    id: 2,
    author: "Marcus Vance",
    rating: 5,
    timeAgo: "4 days ago",
    text: "Simple and tasty. I added a pinch of red chili flakes for extra kick.",
  },
];

function parseMinutes(cookTime = "") {
  const match = String(cookTime).match(/\d+/);
  return match ? Number(match[0]) : null;
}

function formatDate(dateString) {
  if (!dateString) return "Recently";
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AdminRecipes() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [timeFilter, setTimeFilter] = useState("any");
  const [page, setPage] = useState(1);

  const [editing, setEditing] = useState(null);
  const [inspecting, setInspecting] = useState(null);
  const [modalReviews, setModalReviews] = useState(DEFAULT_REVIEWS);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const debouncedSearch = useDebounce(search, 250);

  useEffect(() => {
    let ignore = false;
    getRecipes({ search: debouncedSearch.trim(), category })
      .then((data) => {
        if (ignore) return;
        setRecipes(Array.isArray(data) ? data : []);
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
  }, [debouncedSearch, category]);

  const filteredRecipes = useMemo(() => {
    return recipes.filter((recipe) => {
      if (timeFilter === "any") return true;
      const mins = parseMinutes(recipe.cook_time);
      if (mins === null) return true;
      if (timeFilter === "under15") return mins <= 15;
      if (timeFilter === "under30") return mins <= 30;
      if (timeFilter === "over30") return mins > 30;
      return true;
    });
  }, [recipes, timeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRecipes.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedRecipes = filteredRecipes.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  function openForm(recipe = {}) {
    setNotice("");
    setError("");
    setInspecting(null);
    setEditing(recipe);
  }

  function openInspect(recipe) {
    setConfirmDeleteId(null);
    setModalReviews(DEFAULT_REVIEWS);
    setInspecting(recipe);
  }

  async function handleCreate(data) {
    const created = await createRecipe(data);
    setRecipes((prev) => [...prev, created]);
    setEditing(null);
    setNotice(`Created recipe "${created.title}"`);
  }

  async function handleUpdate(data) {
    const updated = await updateRecipe(editing.id, data);
    setRecipes((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    );
    setEditing(null);
    setNotice(`Updated recipe "${updated.title}"`);
  }

  async function handleDelete(recipe) {
    setError("");
    setNotice("");
    try {
      await deleteRecipe(recipe.id);
      setRecipes((prev) => prev.filter((item) => item.id !== recipe.id));
      setConfirmDeleteId(null);
      if (inspecting?.id === recipe.id) {
        setInspecting(null);
      }
      setNotice(`Deleted recipe "${recipe.title}"`);
    } catch (err) {
      setError(err.message);
    }
  }

  function handleExportCsv() {
    const headers = [
      "ID",
      "Title",
      "Author",
      "Category",
      "Cooking Time",
      "Published Date",
    ];
    const rows = filteredRecipes.map((r) => [
      `REC-${String(r.id).padStart(4, "0")}`,
      `"${String(r.title || "").replaceAll('"', '""')}"`,
      `"${String(r.author_name || "CookConnect Chef").replaceAll('"', '""')}"`,
      `"${String(r.category || "").replaceAll('"', '""')}"`,
      `"${String(r.cook_time || "").replaceAll('"', '""')}"`,
      `"${formatDate(r.created_at)}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((row) => row.join(","))].join(
      "\n",
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "cookconnect-recipes.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  const isEditingExisting = Boolean(editing && editing.id);

  return (
    <div className="mx-auto my-6 w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1760px]">
      <div className="flex flex-col gap-6 rounded-2xl bg-white p-5 sm:p-8">
        {/* Top Header */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl font-bold text-[#1a1c1f] sm:text-4xl">
              Recipe Management
            </h1>
            <p className="text-sm text-[#464555] sm:text-base">
              Manage recipes published by the CookConnect community.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#c7c4d8] bg-white px-4 text-sm font-medium text-[#1a1c1f] transition-colors hover:bg-[#f3f3f7]"
            >
              <span>Export CSV</span>
              <span className="material-icons text-[18px]" aria-hidden="true">
                file_download
              </span>
            </button>

            <button
              type="button"
              onClick={() => openForm()}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-white transition-colors hover:bg-brand-600"
            >
              <span>Create System Recipe</span>
              <span className="material-icons text-[18px]" aria-hidden="true">
                add
              </span>
            </button>
          </div>
        </section>

        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>

        {/* Create / Edit Form */}
        {editing && (
          <RecipeForm
            key={editing.id ?? "new"}
            initial={isEditingExisting ? editing : null}
            title={
              isEditingExisting
                ? `Edit Recipe — ${editing.title}`
                : "Create System Recipe"
            }
            submitLabel={isEditingExisting ? "Save Changes" : "Create Recipe"}
            onSubmit={isEditingExisting ? handleUpdate : handleCreate}
            onCancel={() => setEditing(null)}
          />
        )}

        {/* Search, Time & Category Filters */}
        <section className="flex flex-col gap-4 rounded-xl border border-[#c7c4d8] bg-white p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1">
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
                placeholder="Search recipes by title or description..."
                className="h-11 w-full rounded-lg border border-[#c7c4d8] bg-white pr-4 pl-10 text-sm text-[#1a1c1f] outline-none placeholder:text-[#8c8d8f] focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <span
                  className="material-icons pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[18px] text-[#464555]"
                  aria-hidden="true"
                >
                  schedule
                </span>
                <select
                  aria-label="Filter by cooking time"
                  value={timeFilter}
                  onChange={(e) => {
                    setTimeFilter(e.target.value);
                    setPage(1);
                  }}
                  className="h-10 rounded-lg border border-[#c7c4d8] bg-white pr-8 pl-9 text-sm font-medium text-[#1a1c1f] outline-none focus:border-brand-600"
                >
                  <option value="any">Any Time</option>
                  <option value="under15">15 mins or less</option>
                  <option value="under30">30 mins or less</option>
                  <option value="over30">Over 30 mins</option>
                </select>
              </div>

              <div className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#c7c4d8] bg-[#f3f3f7] px-3 text-sm">
                <span className="font-semibold text-[#1a1c1f]">
                  {filteredRecipes.length}
                </span>
                <span className="font-medium text-[#464555]">
                  total recipes
                </span>
                <span
                  className="material-icons text-[18px] text-brand-700"
                  aria-hidden="true"
                >
                  inventory_2
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-[#dddce8] pt-4">
            <span className="text-xs font-medium text-[#777587]">
              Categories:
            </span>
            <button
              type="button"
              onClick={() => {
                setCategory("");
                setPage(1);
              }}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                category === ""
                  ? "border-brand-700 bg-brand-700 text-white"
                  : "border-[#c7c4d8] bg-white text-[#464555] hover:border-brand-600 hover:text-brand-600"
              }`}
            >
              All Categories
            </button>
            {RECIPE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  category === cat
                    ? "border-brand-700 bg-brand-700 text-white"
                    : "border-[#c7c4d8] bg-white text-[#464555] hover:border-brand-600 hover:text-brand-600"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Recipes Table */}
        <section className="overflow-hidden rounded-xl border border-[#c7c4d8] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#c7c4d8] bg-[#f3f3f7] text-sm font-normal text-[#464555]">
                  <th className="px-4 py-3.5">Recipe</th>
                  <th className="px-4 py-3.5">Author</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Cooking Time</th>
                  <th className="px-4 py-3.5">Published Date</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ededf1]">
                {loading && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-sm text-[#464555]"
                    >
                      Loading recipes...
                    </td>
                  </tr>
                )}
                {!loading && paginatedRecipes.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-sm text-[#464555]"
                    >
                      No recipes match your current filters.
                    </td>
                  </tr>
                )}
                {!loading &&
                  paginatedRecipes.map((recipe) => (
                    <tr
                      key={recipe.id}
                      className="transition-colors hover:bg-[#f9f9fd]"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={uploadUrl(recipe.image_url) || "/images/recipe-pasta.png"}
                            alt={recipe.title}
                            className="size-11 shrink-0 rounded-lg border border-[#e2e2e6] object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-display text-[15px] font-semibold text-[#1a1c1f]">
                              {recipe.title}
                            </p>
                            <p className="text-xs text-[#777587]">
                              ID: #REC-{String(recipe.id).padStart(4, "0")}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-[#464555]">
                        {recipe.author_name || "CookConnect Chef"}
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-full bg-[#ededf1] px-2.5 py-0.5 text-xs font-medium text-brand-800">
                          {recipe.category}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-[#464555]">
                        <span className="inline-flex items-center gap-1">
                          <span
                            className="material-icons text-[15px] text-[#777587]"
                            aria-hidden="true"
                          >
                            schedule
                          </span>
                          {recipe.cook_time}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-[#464555]">
                        {formatDate(recipe.created_at)}
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openInspect(recipe)}
                            className="cursor-pointer rounded px-2.5 py-1 text-sm font-medium text-brand-700 hover:bg-brand-50"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => openForm(recipe)}
                            className="cursor-pointer rounded px-2.5 py-1 text-sm font-medium text-[#464555] hover:bg-[#f3f3f7]"
                          >
                            Edit
                          </button>
                          {confirmDeleteId === recipe.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDelete(recipe)}
                                className="cursor-pointer rounded bg-[#ba1a1a] px-2.5 py-1 text-xs font-medium text-white hover:bg-red-800"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="cursor-pointer rounded border border-[#c7c4d8] px-2 py-1 text-xs font-medium text-[#464555]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(recipe.id)}
                              className="cursor-pointer rounded px-2.5 py-1 text-sm font-medium text-[#ba1a1a] hover:bg-red-50"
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

          {/* Pagination Footer */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-[#c7c4d8] bg-[#fafafc] px-4 py-3 text-sm sm:flex-row">
            <p className="text-[#464555]">
              Showing{" "}
              <strong className="text-[#1a1c1f]">
                {filteredRecipes.length === 0 ? 0 : startIndex + 1}
              </strong>{" "}
              to{" "}
              <strong className="text-[#1a1c1f]">
                {Math.min(startIndex + PAGE_SIZE, filteredRecipes.length)}
              </strong>{" "}
              of{" "}
              <strong className="text-[#1a1c1f]">
                {filteredRecipes.length}
              </strong>{" "}
              recipes
            </p>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="cursor-pointer rounded-lg border border-[#e3e1eb] bg-white px-3 py-1.5 text-sm font-medium text-[#464555] hover:bg-[#f3f3f7] disabled:cursor-not-allowed disabled:text-[#a2a2aa]"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                (num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setPage(num)}
                    className={`flex size-8 cursor-pointer items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                      num === safePage
                        ? "bg-brand-700 text-white"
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
                className="cursor-pointer rounded-lg border border-[#c7c4d8] bg-white px-3 py-1.5 text-sm font-medium text-[#464555] hover:bg-[#f3f3f7] disabled:cursor-not-allowed disabled:text-[#a2a2aa]"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Recipe Inspection Modal */}
      {inspecting && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="recipe-inspect-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          onClick={() => setInspecting(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-[768px] flex-col overflow-hidden rounded-xl border border-[#c7c4d8] bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#c7c4d8] bg-[#f9f9fb] px-6 py-4">
              <div>
                <p className="text-xs font-medium text-brand-700">
                  Recipe Inspection
                </p>
                <h2
                  id="recipe-inspect-title"
                  className="font-display text-xl font-bold text-[#1a1c1f]"
                >
                  Recipe Details &ndash; {inspecting.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setInspecting(null)}
                aria-label="Close modal"
                className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#464555] hover:bg-[#ededf1]"
              >
                <span className="material-icons text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6">
              {/* Top Photo & Summary */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-[220px_1fr]">
                <img
                  src={uploadUrl(inspecting.image_url) || "/images/recipe-pasta.png"}
                  alt={inspecting.title}
                  className="h-44 w-full rounded-xl object-cover"
                />

                <div className="flex flex-col justify-between gap-3">
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2.5 text-xs">
                      <span className="rounded-full bg-[#ededf1] px-2.5 py-0.5 font-medium text-brand-800">
                        {inspecting.category}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#464555]">
                        <span
                          className="material-icons text-[14px] text-[#777587]"
                          aria-hidden="true"
                        >
                          schedule
                        </span>
                        {inspecting.cook_time}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#464555]">
                        <span
                          className="material-icons text-[14px] text-[#777587]"
                          aria-hidden="true"
                        >
                          restaurant
                        </span>
                        2 servings
                      </span>
                    </div>

                    <h3 className="font-display text-2xl font-bold text-[#1a1c1f]">
                      {inspecting.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#464555]">
                      {inspecting.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#dddce8] pt-3 text-sm">
                    <div>
                      <p className="text-xs font-medium text-[#464555]">
                        Author:
                      </p>
                      <p className="font-medium text-[#1a1c1f]">
                        {inspecting.author_name || "CookConnect Chef"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-[#464555]">
                        Status:
                      </p>
                      <p className="inline-flex items-center gap-1.5 font-medium text-brand-700">
                        <span
                          className="size-1.5 rounded-full bg-brand-600"
                          aria-hidden="true"
                        />
                        Published
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ingredients */}
              <div className="flex flex-col gap-3">
                <h4 className="flex items-center gap-2 font-display text-base font-semibold text-[#1a1c1f]">
                  <span
                    className="material-icons text-[18px] text-brand-700"
                    aria-hidden="true"
                  >
                    kitchen
                  </span>
                  Ingredients ({DEFAULT_INGREDIENTS.length})
                </h4>
                <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#e2e2e6] bg-[#fafafc] p-4 sm:grid-cols-2">
                  {DEFAULT_INGREDIENTS.map((ing) => (
                    <div
                      key={ing.name}
                      className="flex items-center gap-2 text-sm"
                    >
                      <span
                        className="material-icons text-[16px] text-brand-700"
                        aria-hidden="true"
                      >
                        check_circle
                      </span>
                      <span className="font-medium text-[#1a1c1f]">
                        {ing.name}
                      </span>
                      <span className="text-xs text-[#777587]">
                        {ing.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cooking Instructions */}
              <div className="flex flex-col gap-3">
                <h4 className="flex items-center gap-2 font-display text-base font-semibold text-[#1a1c1f]">
                  <span
                    className="material-icons text-[18px] text-brand-700"
                    aria-hidden="true"
                  >
                    format_list_numbered
                  </span>
                  Cooking Instructions
                </h4>
                <ol className="flex flex-col gap-2.5">
                  {DEFAULT_STEPS.map((step, index) => (
                    <li
                      key={step}
                      className="flex items-start gap-3 rounded-xl border border-[#e2e2e6] bg-white p-3.5 text-sm text-[#1a1c1f]"
                    >
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                        {index + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Reviews */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h4 className="flex items-center gap-2 font-display text-base font-semibold text-[#1a1c1f]">
                    <span
                      className="material-icons text-[18px] text-brand-700"
                      aria-hidden="true"
                    >
                      rate_review
                    </span>
                    Reviews ({modalReviews.length})
                  </h4>
                  <span className="text-xs font-medium text-[#777587]">
                    Average Rating: 4.8 / 5.0
                  </span>
                </div>

                {modalReviews.length === 0 ? (
                  <p className="rounded-xl border border-[#e2e2e6] p-4 text-center text-xs text-[#777587]">
                    No reviews remaining on this recipe.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {modalReviews.map((review) => (
                      <div
                        key={review.id}
                        className="flex flex-col gap-1.5 rounded-xl border border-[#e2e2e6] bg-white p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[#1a1c1f]">
                              {review.author}
                            </span>
                            <span className="text-xs text-[#bd5700]">
                              {"★".repeat(review.rating)}
                            </span>
                            <span className="text-xs text-[#777587]">
                              {review.timeAgo}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setModalReviews((prev) =>
                                prev.filter((item) => item.id !== review.id),
                              )
                            }
                            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#ba1a1a] hover:underline"
                          >
                            <span
                              className="material-icons text-[14px]"
                              aria-hidden="true"
                            >
                              delete
                            </span>
                            Delete
                          </button>
                        </div>
                        <p className="text-sm text-[#464555]">{review.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between border-t border-[#ededf1] bg-white px-6 py-4">
              <button
                type="button"
                onClick={() => setInspecting(null)}
                className="cursor-pointer rounded-lg border border-[#c7c4d8] px-4 py-2 text-sm font-medium text-[#1a1c1f] hover:bg-[#f3f3f7]"
              >
                Close
              </button>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => openForm(inspecting)}
                  className="cursor-pointer rounded-lg border border-[#c7c4d8] px-4 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50"
                >
                  Edit Recipe
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(inspecting)}
                  className="cursor-pointer rounded-lg bg-[#ba1a1a] px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
                >
                  Delete Recipe
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
