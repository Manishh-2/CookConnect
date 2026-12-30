import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Alert from "../ui/Alert";
import Avatar from "../ui/Avatar";
import { useAuth } from "../../hooks/useAuth";
import { useDebounce } from "../../hooks/useDebounce";
import { getRecipes } from "../../api/recipes";
import {
  createExperience,
  deleteExperience,
  getExperiences,
  likeExperience,
  updateExperience,
} from "../../api/experiences";
import { uploadUrl } from "../../utils/urls";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const DIFFICULTY_OPTIONS = ["Super Easy", "Spot On", "Worth It", "Challenging"];

function formatDate(dateString) {
  if (!dateString) return "Recently";
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function CookingExperiences() {
  const { user, isAdmin } = useAuth();
  const fileInputRef = useRef(null);

  const [experiences, setExperiences] = useState([]);
  const [likedIds, setLikedIds] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [recipeOptions, setRecipeOptions] = useState([]);

  const [search, setSearch] = useState("");
  const [recipeFilter, setRecipeFilter] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedRecipeId, setSelectedRecipeId] = useState("");
  const [rating, setRating] = useState(5);
  const [difficultyFeel, setDifficultyFeel] = useState("Spot On");
  const [notes, setNotes] = useState("");
  const [tweak, setTweak] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const debouncedSearch = useDebounce(search, 250);

  useEffect(() => {
    return () => {
      if (photoPreview && photoPreview.startsWith("blob:")) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  useEffect(() => {
    let ignore = false;
    getRecipes()
      .then((data) => {
        if (ignore || !Array.isArray(data)) return;
        setRecipeOptions(data.map((r) => ({ id: r.id, title: r.title })));
        if (data.length > 0) {
          setSelectedRecipeId((prev) => prev || String(data[0].id));
        }
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    let ignore = false;
    getExperiences({
      recipeId: recipeFilter,
      search: debouncedSearch.trim(),
    })
      .then((data) => {
        if (ignore) return;
        setExperiences(Array.isArray(data) ? data : []);
        setError("");
      })
      .catch((err) => {
        if (!ignore) setError(err.message || "Could not load experiences.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [recipeFilter, debouncedSearch]);

  function openCreateModal() {
    setEditingId(null);
    setSelectedRecipeId(recipeOptions[0] ? String(recipeOptions[0].id) : "");
    setRating(5);
    setDifficultyFeel("Spot On");
    setNotes("");
    setTweak("");
    setPhotoFile(null);
    if (photoPreview && photoPreview.startsWith("blob:")) {
      URL.revokeObjectURL(photoPreview);
    }
    setPhotoPreview("");
    setFormError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    setModalOpen(true);
  }

  function openEditModal(exp) {
    setEditingId(exp.id);
    setSelectedRecipeId(exp.recipe_id ? String(exp.recipe_id) : "");
    setRating(exp.rating);
    setDifficultyFeel(exp.difficulty_feel || "Spot On");
    setNotes(exp.notes);
    setTweak(exp.tweak || "");
    setPhotoFile(null);
    if (photoPreview && photoPreview.startsWith("blob:")) {
      URL.revokeObjectURL(photoPreview);
    }
    setPhotoPreview(exp.image_url ? uploadUrl(exp.image_url) : "");
    setFormError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    setModalOpen(true);
  }

  function handlePhotoPick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setFormError("Please upload a JPG, PNG, or WebP photo of your dish.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setFormError("Dish photo must be smaller than 5 MB.");
      e.target.value = "";
      return;
    }
    setFormError("");
    if (photoPreview && photoPreview.startsWith("blob:")) {
      URL.revokeObjectURL(photoPreview);
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function handleSave(e) {
    e.preventDefault();
    setFormError("");
    if (notes.trim().length < 10) {
      setFormError(
        "Share at least 10 characters about how your dish turned out.",
      );
      return;
    }

    const chosenRecipe = recipeOptions.find(
      (r) => String(r.id) === String(selectedRecipeId),
    );
    const formData = new FormData();
    if (selectedRecipeId) formData.append("recipeId", selectedRecipeId);
    if (chosenRecipe?.title) formData.append("recipeTitle", chosenRecipe.title);
    formData.append("rating", String(rating));
    formData.append("difficultyFeel", difficultyFeel);
    formData.append("notes", notes.trim());
    formData.append("tweak", tweak.trim());
    if (photoFile) {
      formData.append("image", photoFile);
    }

    setSubmitting(true);
    try {
      if (editingId) {
        const updated = await updateExperience(editingId, formData);
        setExperiences((prev) =>
          prev.map((item) => (item.id === editingId ? updated : item)),
        );
        setNotice("Updated your cooking experience!");
      } else {
        const created = await createExperience(formData);
        setExperiences((prev) => [created, ...prev]);
        setNotice(`Shared your "${created.recipe_title}" cooking experience!`);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message || "Could not save cooking experience.");
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleLike(id) {
    const currentlyLiked = Boolean(likedIds[id]);
    const delta = currentlyLiked ? -1 : 1;
    setLikedIds((prev) => ({ ...prev, [id]: !currentlyLiked }));
    try {
      const updated = await likeExperience(id, delta);
      setExperiences((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, likes: updated.likes } : item,
        ),
      );
    } catch {
      setLikedIds((prev) => ({ ...prev, [id]: currentlyLiked }));
    }
  }

  async function handleDelete(exp) {
    setError("");
    try {
      await deleteExperience(exp.id);
      setExperiences((prev) => prev.filter((item) => item.id !== exp.id));
      setConfirmDeleteId(null);
      setNotice(`Removed cooking experience for "${exp.recipe_title}".`);
    } catch (err) {
      setError(err.message || "Could not delete cooking experience.");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Alert type="success">{notice}</Alert>
      <Alert>{error}</Alert>

      {/* Toolbar */}
      <section className="flex flex-col gap-3 rounded-xl border border-[#c7c4d8] bg-[#faf9f6] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-lg">
          <span
            className="material-icons pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[18px] text-[#777587]"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search cooking results by recipe, cook, or tweak..."
            className="h-11 w-full rounded-lg border border-[#c7c4d8] bg-white pr-4 pl-10 text-base text-[#1a1c1f] outline-none placeholder:text-[#8c8d8f] focus:border-brand-600 focus:ring-2 focus:ring-brand-100 sm:text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter experiences by recipe"
            value={recipeFilter}
            onChange={(e) => setRecipeFilter(e.target.value)}
            className="h-11 rounded-lg border border-[#c7c4d8] bg-white px-3.5 text-sm font-medium text-[#1a1c1f] outline-none focus:border-brand-600"
          >
            <option value="">All Recipes</option>
            {recipeOptions.map((r) => (
              <option key={r.id} value={String(r.id)}>
                {r.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
          >
            <span className="material-icons text-[18px]" aria-hidden="true">
              add_a_photo
            </span>
            <span>Share Dish Photo</span>
          </button>
        </div>
      </section>

      {/* Experiences Grid */}
      {loading ? (
        <div className="rounded-xl border border-[#e3e1eb] bg-[#faf9f6] p-10 text-center text-sm text-[#464555]">
          Loading cooking experiences...
        </div>
      ) : experiences.length === 0 ? (
        <div className="rounded-xl border border-[#e3e1eb] bg-[#faf9f6] p-10 text-center">
          <p className="font-display text-lg font-semibold text-[#1a1c1f]">
            No cooking experiences shared yet
          </p>
          <p className="mt-1 text-sm text-[#464555]">
            Cook a recipe from CookConnect and upload a photo of how your dish
            turned out!
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {experiences.map((exp) => {
            const canManage =
              isAdmin || (user?.id && exp.user_id === user.id);
            const liked = Boolean(likedIds[exp.id]);

            return (
              <article
                key={exp.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#e3e1eb] bg-white transition-shadow hover:shadow-md"
              >
                <div className="relative h-52 w-full overflow-hidden bg-[#f3f2ee]">
                  <img
                    src={uploadUrl(exp.image_url)}
                    alt={`${exp.recipe_title} cooked by ${exp.author_name}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-[#1a1c1f] shadow-xs">
                    {exp.difficulty_feel}
                  </span>
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-[#974400] shadow-xs">
                    <span
                      className="material-icons text-[14px]"
                      aria-hidden="true"
                    >
                      star
                    </span>
                    {exp.rating}.0
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar
                        user={{
                          full_name: exp.author_name,
                          avatar_path: exp.author_avatar,
                        }}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-semibold text-[#1a1c1f]">
                          {exp.author_name}
                        </p>
                        <p className="text-xs text-[#777587]">
                          {formatDate(exp.created_at)}
                        </p>
                      </div>
                    </div>

                    {exp.recipe_id ? (
                      <Link
                        to={`/recipes/${exp.recipe_id}`}
                        className="font-display text-lg font-bold leading-snug text-[#1a1c1f] transition-colors hover:text-brand-600"
                      >
                        {exp.recipe_title}
                      </Link>
                    ) : (
                      <h3 className="font-display text-lg font-bold leading-snug text-[#1a1c1f]">
                        {exp.recipe_title}
                      </h3>
                    )}

                    <p className="text-sm leading-relaxed text-[#464555]">
                      {exp.notes}
                    </p>

                    {exp.tweak && (
                      <div className="rounded-lg border border-[#eceae4] bg-[#faf9f6] p-3 text-xs">
                        <span className="font-semibold text-brand-700">
                          Cook&apos;s Tweak:{" "}
                        </span>
                        <span className="text-[#464555]">{exp.tweak}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#ededf1] pt-3.5 text-xs">
                    <button
                      type="button"
                      onClick={() => toggleLike(exp.id)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-semibold transition-colors ${
                        liked
                          ? "bg-[#f0efff] text-brand-700"
                          : "bg-[#f3f3f7] text-[#464555] hover:text-brand-700"
                      }`}
                    >
                      <span
                        className="material-icons text-[16px]"
                        aria-hidden="true"
                      >
                        {liked ? "favorite" : "favorite_border"}
                      </span>
                      <span>{exp.likes || 0}</span>
                    </button>

                    <div className="flex items-center gap-2">
                      {canManage &&
                        (confirmDeleteId === exp.id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleDelete(exp)}
                              className="cursor-pointer rounded bg-[#ba1a1a] px-2.5 py-1 font-semibold text-white"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="cursor-pointer rounded border border-[#d8d6e2] px-2 py-1 text-[#464555]"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditModal(exp)}
                              className="cursor-pointer font-semibold text-[#464555] hover:text-brand-600"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(exp.id)}
                              className="cursor-pointer font-semibold text-[#ba1a1a] hover:underline"
                            >
                              Delete
                            </button>
                          </>
                        ))}

                      {exp.recipe_id && (
                        <Link
                          to={`/recipes/${exp.recipe_id}`}
                          className="font-semibold text-brand-700 hover:underline"
                        >
                          Recipe &rarr;
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Share / Edit Experience Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="exp-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#c7c4d8] bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#ededf1] px-6 py-4">
              <h2
                id="exp-modal-title"
                className="font-display text-lg font-bold text-[#1a1c1f]"
              >
                {editingId
                  ? "Edit Cooking Experience"
                  : "Share Your Cooking Result"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[#777587] hover:bg-[#f3f3f7]"
              >
                <span className="material-icons text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSave} className="flex flex-col gap-4 p-6">
              <Alert>{formError}</Alert>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="exp-recipe"
                  className="text-sm font-medium text-[#1a1c1f]"
                >
                  Which recipe did you cook? *
                </label>
                <select
                  id="exp-recipe"
                  value={selectedRecipeId}
                  onChange={(e) => setSelectedRecipeId(e.target.value)}
                  className="h-11 rounded-lg border border-[#c7c4d8] bg-white px-3.5 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                >
                  {recipeOptions.map((r) => (
                    <option key={r.id} value={String(r.id)}>
                      {r.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium text-[#1a1c1f]">
                    Your Rating
                  </span>
                  <div className="flex items-center gap-1 pt-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} out of 5`}
                        className="cursor-pointer p-0.5"
                      >
                        <span
                          className={`material-icons text-[24px] ${
                            star <= rating ? "text-[#f59e0b]" : "text-[#d4d2df]"
                          }`}
                        >
                          star
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="exp-difficulty"
                    className="text-sm font-medium text-[#1a1c1f]"
                  >
                    How did it feel?
                  </label>
                  <select
                    id="exp-difficulty"
                    value={difficultyFeel}
                    onChange={(e) => setDifficultyFeel(e.target.value)}
                    className="h-11 rounded-lg border border-[#c7c4d8] bg-white px-3.5 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                  >
                    {DIFFICULTY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="exp-notes"
                  className="text-sm font-medium text-[#1a1c1f]"
                >
                  How did it turn out? *
                </label>
                <textarea
                  id="exp-notes"
                  rows={3}
                  required
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share texture, flavor, timing, or kitchen tips..."
                  className="rounded-lg border border-[#c7c4d8] p-3 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="exp-tweak"
                  className="text-sm font-medium text-[#1a1c1f]"
                >
                  Any ingredient swaps or tweaks? (optional)
                </label>
                <input
                  id="exp-tweak"
                  type="text"
                  value={tweak}
                  onChange={(e) => setTweak(e.target.value)}
                  placeholder="e.g., Used oat milk instead of cream + extra garlic"
                  className="h-11 rounded-lg border border-[#c7c4d8] px-3.5 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="exp-photo"
                  className="text-sm font-medium text-[#1a1c1f]"
                >
                  Upload Photo of Your Cooked Dish (JPG, PNG, WebP — max 5 MB)
                </label>
                <input
                  ref={fileInputRef}
                  id="exp-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoPick}
                  className="text-xs text-[#464555] file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand-600 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-brand-700"
                />
                {photoPreview && (
                  <img
                    src={photoPreview}
                    alt="Cooked dish preview"
                    className="h-36 w-full rounded-xl border border-[#e3e1eb] object-cover"
                  />
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 cursor-pointer rounded-lg border border-[#c7c4d8] px-4 text-sm font-medium text-[#464555] hover:bg-[#f3f3f7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 cursor-pointer rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {submitting
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Post Experience"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
