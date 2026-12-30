import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Alert from "../components/ui/Alert";
import RecipeCard from "../components/recipes/RecipeCard";
import RecipeForm from "../components/recipes/RecipeForm";
import { useDebounce } from "../hooks/useDebounce";
import { useAuth } from "../hooks/useAuth";
import { RECIPE_CATEGORIES } from "../utils/validators";
import { deleteRecipe, getRecipes, updateRecipe } from "../api/recipes";

const PAGE_SIZE = 6;

function parseMinutes(cookTime = "") {
  const match = String(cookTime).match(/\d+/);
  return match ? Number(match[0]) : null;
}

function parseSearchTerms(raw = "") {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return [];
  if (trimmed.includes(",")) {
    return trimmed
      .split(",")
      .map((term) => term.trim())
      .filter(Boolean);
  }
  return trimmed.split(/\s+/).filter(Boolean);
}

export default function Recipes() {
  const { user, isAdmin } = useAuth();
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";
  const urlCategory = searchParams.get("category") || "";
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  const [prevUrlCategory, setPrevUrlCategory] = useState(urlCategory);

  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState(urlSearch);
  const [category, setCategory] = useState(urlCategory);
  const [timeFilter, setTimeFilter] = useState("any");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const debouncedSearch = useDebounce(search, 250);

  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearch(urlSearch);
    setPage(1);
  }
  if (urlCategory !== prevUrlCategory) {
    setPrevUrlCategory(urlCategory);
    setCategory(urlCategory);
    setPage(1);
  }

  const searchTerms = useMemo(
    () => parseSearchTerms(debouncedSearch),
    [debouncedSearch],
  );

  useEffect(() => {
    let ignore = false;
    getRecipes({
      search: searchTerms.join(","),
      category,
    })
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
  }, [searchTerms, category]);

  const filteredRecipes = useMemo(() => {
    const withScore = recipes
      .filter((recipe) => {
        if (searchTerms.length > 0) {
          const haystack =
            `${recipe.title} ${recipe.description} ${recipe.ingredients || ""} ${recipe.category} ${recipe.author_name || ""}`.toLowerCase();
          if (!searchTerms.some((term) => haystack.includes(term))) {
            return false;
          }
        }
        if (timeFilter === "any") return true;
        const mins = parseMinutes(recipe.cook_time);
        if (mins === null) return true;
        if (timeFilter === "under15") return mins <= 15;
        if (timeFilter === "under30") return mins <= 30;
        if (timeFilter === "over30") return mins > 30;
        return true;
      })
      .map((recipe) => {
        if (searchTerms.length === 0) return { recipe, score: 0 };
        const haystack =
          `${recipe.title} ${recipe.description} ${recipe.ingredients || ""}`.toLowerCase();
        const score = searchTerms.filter((t) => haystack.includes(t)).length;
        return { recipe, score };
      });

    if (searchTerms.length > 0) {
      withScore.sort((a, b) => b.score - a.score);
    }
    return withScore.map((entry) => entry.recipe);
  }, [recipes, searchTerms, timeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRecipes.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRecipes = filteredRecipes.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  function openEditForm(recipe) {
    setNotice("");
    setError("");
    setEditing(recipe);
  }

  async function handleUpdate(data) {
    const updated = await updateRecipe(editing.id, data);
    setRecipes((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    setEditing(null);
    setNotice(`Updated "${updated.title}"`);
  }

  async function handleDelete(recipe) {
    setNotice("");
    setError("");
    try {
      await deleteRecipe(recipe.id);
      setRecipes((prev) => prev.filter((r) => r.id !== recipe.id));
      setNotice(`Deleted "${recipe.title}"`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="mx-auto my-6 w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1760px]">
      <div className="flex flex-col gap-8 rounded-2xl bg-white p-5 sm:p-8 lg:gap-10">
        {/* Page Heading */}
        <section className="flex flex-col gap-1.5">
          <h1 className="font-display text-3xl font-bold text-[#1a1c1f] sm:text-4xl">
            Explore Recipes
          </h1>
          <p className="text-base text-[#464555] sm:text-lg">
            Discover and cook recipes shared by fellow home cooks in our
            community.
          </p>
        </section>

        {/* Search, Category, Time & Share Recipe Bar */}
        <section className="rounded-xl border border-[#c7c4d8] bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-[576px]">
              <span
                className="material-icons pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[18px] text-[#777587]"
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
                placeholder="Search recipes or ingredients you have (e.g. garlic, pasta, chickpeas)..."
                className="h-11 w-full rounded-lg border border-[#c7c4d8] bg-white pr-4 pl-10 text-base text-[#1a1c1f] outline-none placeholder:text-[#8c8d8f] focus:border-brand-600 focus:ring-2 focus:ring-brand-100 sm:text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                aria-label="Filter by category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                className="h-11 min-w-[142px] flex-1 rounded-lg border border-[#c7c4d8] bg-white px-3.5 text-sm font-medium text-[#1a1c1f] outline-none focus:border-brand-600 sm:flex-none"
              >
                <option value="">All Categories</option>
                {RECIPE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by cooking time"
                value={timeFilter}
                onChange={(e) => {
                  setTimeFilter(e.target.value);
                  setPage(1);
                }}
                className="h-11 min-w-[140px] flex-1 rounded-lg border border-[#c7c4d8] bg-white px-3.5 text-sm font-medium text-[#1a1c1f] outline-none focus:border-brand-600 sm:flex-none"
              >
                <option value="any">Any Time</option>
                <option value="under15">15 mins or less</option>
                <option value="under30">30 mins or less</option>
                <option value="over30">Over 30 mins</option>
              </select>

              <Link
                to="/recipes/new"
                className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-brand-600 px-5 text-sm font-medium text-white transition-colors hover:bg-brand-700 sm:w-auto"
              >
                + Share Recipe
              </Link>
            </div>
          </div>

          {searchTerms.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#ededf1] pt-3 text-xs">
              <span className="font-medium text-[#464555]">
                Matching ingredients / keywords:
              </span>
              {searchTerms.map((term, idx) => (
                <span
                  key={`${term}-${idx}`}
                  className="rounded-full bg-[#e2dfff] px-2.5 py-0.5 font-semibold text-brand-800"
                >
                  {term}
                </span>
              ))}
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                className="cursor-pointer font-semibold text-[#ba1a1a] hover:underline"
              >
                Clear
              </button>
            </div>
          )}
        </section>

        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>

        {/* Owner / Admin Quick Edit Form */}
        {editing && (
          <RecipeForm
            key={editing.id}
            initial={editing}
            title={`Edit Recipe — ${editing.title}`}
            submitLabel="Save changes"
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
          />
        )}

        {/* 3-Column Recipe Grid */}
        <section>
          {loading && (
            <p className="text-sm text-[#464555]">Loading recipes...</p>
          )}
          {!loading && paginatedRecipes.length === 0 && (
            <div className="rounded-xl border border-[#c7c4d8] bg-[#f3f3f7] p-8 text-center">
              <p className="font-display text-base font-semibold text-[#1a1c1f]">
                No recipes found
              </p>
              <p className="mt-1 text-sm text-[#464555]">
                Try another search term, clear your filters, or share the first
                recipe in this category.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {paginatedRecipes.map((recipe) => {
              const canManage =
                isAdmin || (Boolean(user?.id) && recipe.user_id === user.id);
              return (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  canManage={canManage}
                  onEdit={openEditForm}
                  onDelete={handleDelete}
                />
              );
            })}
          </div>
        </section>

        {/* Pagination */}
        <nav
          aria-label="Recipes pagination"
          className="flex flex-col items-center justify-between gap-4 border-t border-[#c7c4d8] pt-6 sm:flex-row"
        >
          <p className="text-sm text-[#464555]">
            Page <strong className="font-medium text-[#1a1c1f]">{safePage}</strong>{" "}
            of <strong className="font-medium text-[#1a1c1f]">{totalPages}</strong>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-lg border border-[#e3e1eb] bg-white px-3.5 text-sm font-medium text-[#464555] transition-colors hover:bg-[#f3f3f7] disabled:cursor-not-allowed disabled:text-[#a2a2aa]"
            >
              <span className="material-icons text-[16px]" aria-hidden="true">
                chevron_left
              </span>
              <span>Previous</span>
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                (num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setPage(num)}
                    className={`flex size-10 cursor-pointer items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                      num === safePage
                        ? "bg-brand-600 text-white"
                        : "text-[#1a1c1f] hover:bg-[#f3f3f7]"
                    }`}
                  >
                    {num}
                  </button>
                ),
              )}
            </div>

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-lg border border-[#c7c4d8] bg-white px-3.5 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-50 disabled:cursor-not-allowed disabled:border-[#e3e1eb] disabled:text-[#a2a2aa]"
            >
              <span>Next</span>
              <span className="material-icons text-[16px]" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
}
