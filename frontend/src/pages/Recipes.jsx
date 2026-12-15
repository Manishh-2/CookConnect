import { useEffect, useState } from "react";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import RecipeCard from "../components/recipes/RecipeCard";
import RecipeForm from "../components/recipes/RecipeForm";
import { useDebounce } from "../hooks/useDebounce";
import { useAuth } from "../hooks/useAuth";
import { RECIPE_CATEGORIES } from "../utils/validators";
import {
  createRecipe,
  deleteRecipe,
  getRecipes,
  updateRecipe,
} from "../api/recipes";

export default function Recipes() {
  const { isAdmin } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [editing, setEditing] = useState(null);
  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    let ignore = false;
    getRecipes({ search: debouncedSearch.trim(), category })
      .then((data) => {
        if (ignore) return;
        setRecipes(data);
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

  function openForm(recipe = {}) {
    setNotice("");
    setError("");
    setEditing(recipe);
  }

  async function handleCreate(data) {
    const created = await createRecipe(data);
    setRecipes((prev) => [...prev, created]);
    setEditing(null);
    setNotice("Recipe added");
  }

  async function handleUpdate(data) {
    const updated = await updateRecipe(editing.id, data);
    setRecipes((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    setEditing(null);
    setNotice("Recipe updated");
  }

  async function handleDelete(recipe) {
    setNotice("");
    setError("");
    try {
      await deleteRecipe(recipe.id);
      setRecipes((prev) => prev.filter((r) => r.id !== recipe.id));
      setNotice("Recipe deleted");
    } catch (err) {
      setError(err.message);
    }
  }

  const isEditingExisting = Boolean(editing && editing.id);

  return (
    <div className="mx-auto my-6 w-full max-w-[1280px] px-4 sm:px-6 lg:px-0">
      <div className="flex flex-col gap-6 rounded-2xl bg-white px-5 py-8 sm:px-10 sm:py-12">
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-[#ededf1] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#c7c4d8] bg-[#f3f3f7] px-3 py-0.5">
              <span className="text-xs font-medium text-brand-800">
                Community Cookbook
              </span>
              <span
                className="size-2 rounded-full bg-brand-600"
                aria-hidden="true"
              />
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold text-[#1a1c1f] sm:text-3xl">
              Explore Recipes
            </h1>
            <p className="mt-1 text-sm text-[#464555]">
              {recipes.length} {recipes.length === 1 ? "recipe" : "recipes"}{" "}
              shown
            </p>
          </div>

          {isAdmin && (
            <Button
              className="w-full sm:w-auto"
              onClick={() => openForm()}
            >
              <span className="material-icons text-[18px]" aria-hidden="true">
                add
              </span>
              Add Recipe
            </Button>
          )}
        </div>

        {/* Alerts & Admin Form */}
        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>

        {isAdmin && editing && (
          <RecipeForm
            key={editing.id ?? "new"}
            initial={isEditingExisting ? editing : null}
            title={isEditingExisting ? "Edit recipe" : "Add a new recipe"}
            submitLabel={isEditingExisting ? "Save changes" : "Add recipe"}
            onSubmit={isEditingExisting ? handleUpdate : handleCreate}
            onCancel={() => setEditing(null)}
          />
        )}

        {/* Search & Category Filters */}
        <div className="flex flex-col gap-4">
          <Input
            id="recipe-search"
            type="search"
            label="Search recipes"
            placeholder="Search by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCategory("")}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                category === ""
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-[#c7c4d8] bg-white text-[#464555] hover:border-brand-600 hover:text-brand-600"
              }`}
            >
              All
            </button>
            {RECIPE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  category === cat
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-[#c7c4d8] bg-white text-[#464555] hover:border-brand-600 hover:text-brand-600"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Recipe Grid */}
        <div className="pt-2">
          {loading && (
            <p className="text-sm text-[#464555]">Loading recipes...</p>
          )}
          {!loading && recipes.length === 0 && (
            <div className="rounded-xl border border-[#c7c4d8] bg-[#f3f3f7] p-8 text-center">
              <p className="font-display text-base font-semibold text-[#1a1c1f]">
                No recipes found
              </p>
              <p className="mt-1 text-sm text-[#464555]">
                Try a different search term or clear your category filter.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                canManage={isAdmin}
                onEdit={openForm}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
