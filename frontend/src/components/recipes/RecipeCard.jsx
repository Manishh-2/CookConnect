import { useState } from "react";
import Button from "../ui/Button";

export default function RecipeCard({ recipe, canManage, onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false);

  const authorName = recipe.author_name || "CookConnect Chef";
  const initial = authorName.charAt(0).toUpperCase();

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#c7c4d8] bg-white transition-shadow hover:shadow-md">
      {/* Image + Category Pill */}
      <div className="relative h-44 w-full overflow-hidden bg-[#ededf1]">
        <img
          src={recipe.image_url || "/images/recipe-pasta.png"}
          alt={recipe.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute top-3 right-3 rounded-full border border-[#c7c4d8] bg-white px-2.5 py-0.5 text-xs font-medium text-brand-800">
          {recipe.category}
        </span>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="flex flex-col gap-2">
          <h3 className="font-display text-base font-semibold text-[#1a1c1f]">
            {recipe.title}
          </h3>

          <div className="flex items-center gap-1 text-xs font-medium text-[#464555]">
            <span
              className="material-icons text-[14px] text-[#777587]"
              aria-hidden="true"
            >
              schedule
            </span>
            <span>{recipe.cook_time}</span>
          </div>

          <p className="line-clamp-3 text-sm leading-relaxed text-[#464555]">
            {recipe.description}
          </p>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#ededf1] pt-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-medium text-brand-800">
              {initial}
            </span>
            <span className="text-sm font-medium text-[#464555]">
              {authorName}
            </span>
          </div>

          {canManage && (
            <div className="flex flex-wrap gap-2">
              {confirming ? (
                <>
                  <Button
                    variant="danger"
                    className="min-h-9 px-3 text-xs"
                    onClick={() => onDelete(recipe)}
                  >
                    Yes, delete
                  </Button>
                  <Button
                    variant="outline"
                    className="min-h-9 px-3 text-xs"
                    onClick={() => setConfirming(false)}
                  >
                    Cancel
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    className="min-h-9 px-3 text-xs"
                    onClick={() => onEdit(recipe)}
                  >
                    <span
                      className="material-icons text-[15px]"
                      aria-hidden="true"
                    >
                      edit
                    </span>
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    className="min-h-9 px-3 text-xs hover:bg-red-50 hover:text-red-600"
                    onClick={() => setConfirming(true)}
                  >
                    <span
                      className="material-icons text-[15px]"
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
