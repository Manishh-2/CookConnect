import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../ui/Button";
import { uploadUrl } from "../../utils/urls";

export default function RecipeCard({ recipe, canManage, onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false);

  const authorName = recipe.author_name || "CookConnect Chef";
  const firstName = authorName.split(" ")[0];
  const initial = authorName.charAt(0).toUpperCase();
  const rating = recipe.rating || "4.8";

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#c7c4d8] bg-white transition-shadow hover:shadow-md">
      {/* Cover Photo + Category & Rating Pills */}
      <Link
        to={`/recipes/${recipe.id}`}
        className="relative block h-48 w-full overflow-hidden bg-[#ededf1]"
      >
        <img
          src={uploadUrl(recipe.image_url) || "/images/recipe-pasta.png"}
          alt={recipe.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 rounded-full border border-[#dddce8] bg-white px-2.5 py-0.5 text-xs font-medium text-brand-800">
          {recipe.category}
        </span>
        <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full border border-[#dddce8] bg-white px-2.5 py-0.5 text-xs font-medium text-[#1a1c1f]">
          <span
            className="material-icons text-[14px] text-[#bd5700]"
            aria-hidden="true"
          >
            star
          </span>
          {rating}
        </span>
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="flex flex-col gap-2.5">
          {/* Meta Row */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#464555]">
            <span className="inline-flex items-center gap-1">
              <span
                className="material-icons text-[14px] text-[#777587]"
                aria-hidden="true"
              >
                schedule
              </span>
              {recipe.cook_time}
            </span>
            <span className="inline-flex items-center gap-1">
              <span
                className="material-icons text-[14px] text-[#777587]"
                aria-hidden="true"
              >
                person
              </span>
              {authorName}
            </span>
          </div>

          <Link to={`/recipes/${recipe.id}`}>
            <h3 className="font-display text-lg font-semibold leading-snug text-[#1a1c1f] transition-colors group-hover:text-brand-600 sm:text-xl">
              {recipe.title}
            </h3>
          </Link>

          <p className="line-clamp-3 text-sm leading-relaxed text-[#464555]">
            {recipe.description}
          </p>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#ededf1] pt-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-medium text-brand-700">
                {initial}
              </span>
              <span className="text-xs font-medium text-[#464555]">
                Shared by {firstName}
              </span>
            </div>

            <Link
              to={`/recipes/${recipe.id}`}
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 transition-colors hover:text-brand-600"
            >
              <span>View Recipe</span>
              <span className="material-icons text-[15px]" aria-hidden="true">
                arrow_forward
              </span>
            </Link>
          </div>

          {canManage && (
            <div className="flex flex-wrap gap-2 border-t border-[#ededf1] pt-3">
              {confirming ? (
                <>
                  <Button
                    variant="danger"
                    className="min-h-8 px-3 text-xs"
                    onClick={() => onDelete(recipe)}
                  >
                    Yes, delete
                  </Button>
                  <Button
                    variant="outline"
                    className="min-h-8 px-3 text-xs"
                    onClick={() => setConfirming(false)}
                  >
                    Cancel
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    className="min-h-8 px-3 text-xs"
                    onClick={() => onEdit(recipe)}
                  >
                    <span
                      className="material-icons text-[14px]"
                      aria-hidden="true"
                    >
                      edit
                    </span>
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    className="min-h-8 px-3 text-xs hover:bg-red-50 hover:text-red-600"
                    onClick={() => setConfirming(true)}
                  >
                    <span
                      className="material-icons text-[14px]"
                      aria-hidden="true"
                    >
                      delete_outline
                    </span>
                    Delete
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
