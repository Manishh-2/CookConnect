import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Alert from "../components/ui/Alert";
import RecipeForm from "../components/recipes/RecipeForm";
import { useAuth } from "../hooks/useAuth";
import { getRecipeById, updateRecipe } from "../api/recipes";

export default function EditRecipe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    getRecipeById(id)
      .then((data) => {
        if (ignore) return;
        setRecipe(data);
        setError("");
      })
      .catch((err) => {
        if (!ignore) setError(err.message || "Could not load recipe.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  const canManage =
    isAdmin || (Boolean(user?.id) && recipe && recipe.user_id === user.id);

  async function handleUpdate(payload) {
    const updated = await updateRecipe(id, payload);
    navigate(`/recipes/${updated.id}`);
  }

  return (
    <div className="mx-auto my-6 w-full max-w-[960px] px-4 sm:px-6 lg:px-0">
      <div className="flex flex-col gap-6 rounded-2xl bg-white p-5 sm:p-8">
        {/* Breadcrumb + Back Link */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-[#5e6166]"
          >
            <Link to="/" className="hover:text-brand-600">
              Home
            </Link>
            <span className="text-[#c7c4d8]">/</span>
            <Link to="/recipes" className="hover:text-brand-600">
              Recipes
            </Link>
            {recipe && (
              <>
                <span className="text-[#c7c4d8]">/</span>
                <Link
                  to={`/recipes/${recipe.id}`}
                  className="hover:text-brand-600"
                >
                  {recipe.title}
                </Link>
              </>
            )}
            <span className="text-[#c7c4d8]">/</span>
            <span className="font-medium text-brand-700">Edit</span>
          </nav>

          <Link
            to={recipe ? `/recipes/${recipe.id}` : "/recipes"}
            className="inline-flex items-center gap-1 font-display text-sm font-semibold text-brand-700 hover:text-brand-600"
          >
            <span className="material-icons text-[16px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Recipe</span>
          </Link>
        </div>

        {/* Heading */}
        <div className="border-b border-[#eceae4] pb-5">
          <h1 className="font-display text-2xl font-bold text-[#1a1c1f] sm:text-3xl">
            Edit Recipe
          </h1>
          <p className="mt-1 text-sm text-[#464555]">
            Update your recipe title, category, cook time, ingredients,
            description, or upload a fresh dish photo.
          </p>
        </div>

        {loading && (
          <p className="text-sm text-[#464555]">Loading recipe details...</p>
        )}

        <Alert>{error}</Alert>

        {!loading && recipe && !canManage && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
            <p className="font-semibold">
              You don&apos;t have permission to edit this recipe.
            </p>
            <p className="mt-1">
              Only the recipe&apos;s author or a CookConnect administrator can
              make changes.
            </p>
            <Link
              to={`/recipes/${recipe.id}`}
              className="mt-3 inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline"
            >
              Return to recipe &rarr;
            </Link>
          </div>
        )}

        {!loading && recipe && canManage && (
          <RecipeForm
            key={recipe.id}
            initial={recipe}
            title={`Editing — ${recipe.title}`}
            submitLabel="Save Recipe Changes"
            onSubmit={handleUpdate}
            onCancel={() => navigate(`/recipes/${recipe.id}`)}
          />
        )}
      </div>
    </div>
  );
}
