import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Alert from "../ui/Alert";
import Avatar from "../ui/Avatar";
import { useAuth } from "../../hooks/useAuth";
import { useDebounce } from "../../hooks/useDebounce";
import { getRecipes } from "../../api/recipes";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const INITIAL_EXPERIENCES = [
  {
    id: 1,
    userId: null,
    authorName: "Ananya Roy",
    recipeId: 1,
    recipeTitle: "Creamy Garlic Herb Pasta",
    rating: 5,
    difficultyFeel: "Spot On",
    createdAt: "2 hours ago",
    notes:
      "Made this in a single electric skillet on a busy weeknight. Swapped half the butter for extra olive oil and tossed in baby spinach right at the end—super creamy and came together in 18 minutes!",
    tweak: "Added 1 handful of baby spinach & extra lemon zest",
    imageUrl: "/images/profile-spaghetti.png",
    likes: 18,
    liked: false,
  },
  {
    id: 2,
    userId: null,
    authorName: "Marcus Vance",
    recipeId: 2,
    recipeTitle: "Berry Acai Smoothie Bowl",
    rating: 5,
    difficultyFeel: "Super Easy",
    createdAt: "Yesterday",
    notes:
      "Used frozen mixed berries + half a frozen banana with oat milk so my compact blender could handle it smoothly. Topped with toasted oats and chia seeds—kept me full all morning.",
    tweak: "Oat milk instead of almond milk + toasted rolled oats",
    imageUrl: "/images/recipe-acai.png",
    likes: 24,
    liked: false,
  },
  {
    id: 3,
    userId: null,
    authorName: "Priya Patel",
    recipeId: 3,
    recipeTitle: "Roasted Chickpea Salad",
    rating: 4,
    difficultyFeel: "Spot On",
    createdAt: "3 days ago",
    notes:
      "Patted the chickpeas completely dry with a paper towel before air-frying at 190°C for 11 minutes—they came out ridiculously crunchy! Paired with cucumber, cherry tomatoes, and tahini lemon drizzle.",
    tweak: "Air-fried chickpeas at 190°C instead of oven roasting",
    imageUrl: "/images/recipe-chickpea.png",
    likes: 15,
    liked: false,
  },
  {
    id: 4,
    userId: null,
    authorName: "David Kim",
    recipeId: 4,
    recipeTitle: "Dark Chocolate Lava Pots",
    rating: 5,
    difficultyFeel: "Worth It",
    createdAt: "5 days ago",
    notes:
      "Baked in two small ceramic ramekins and pulled them out right at 10 minutes while the centers still jiggled slightly. Warm molten chocolate center every single time!",
    tweak: "Pinch of flaky sea salt on top before serving",
    imageUrl: "/images/recipe-lava-pots.png",
    likes: 31,
    liked: false,
  },
];

const DIFFICULTY_OPTIONS = ["Super Easy", "Spot On", "Worth It", "Challenging"];

export default function CookingExperiences() {
  const { user, isAdmin } = useAuth();
  const fileInputRef = useRef(null);

  const [experiences, setExperiences] = useState(INITIAL_EXPERIENCES);
  const [recipeOptions, setRecipeOptions] = useState([
    { id: 1, title: "Creamy Garlic Herb Pasta" },
    { id: 2, title: "Berry Acai Smoothie Bowl" },
    { id: 3, title: "Roasted Chickpea Salad" },
    { id: 4, title: "Dark Chocolate Lava Pots" },
  ]);

  const [search, setSearch] = useState("");
  const [recipeFilter, setRecipeFilter] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedRecipeId, setSelectedRecipeId] = useState("1");
  const [rating, setRating] = useState(5);
  const [difficultyFeel, setDifficultyFeel] = useState("Spot On");
  const [notes, setNotes] = useState("");
  const [tweak, setTweak] = useState("");
  const [photoPreview, setPhotoPreview] = useState("");
  const [formError, setFormError] = useState("");

  const debouncedSearch = useDebounce(search, 200);

  useEffect(() => {
    let ignore = false;
    getRecipes()
      .then((data) => {
        if (ignore || !Array.isArray(data) || data.length === 0) return;
        setRecipeOptions(data.map((r) => ({ id: r.id, title: r.title })));
        setSelectedRecipeId(String(data[0].id));
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  const filteredExperiences = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return experiences.filter((item) => {
      if (recipeFilter && String(item.recipeId) !== recipeFilter) return false;
      if (!q) return true;
      return (
        item.recipeTitle.toLowerCase().includes(q) ||
        item.authorName.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q) ||
        (item.tweak && item.tweak.toLowerCase().includes(q))
      );
    });
  }, [experiences, debouncedSearch, recipeFilter]);

  function openCreateModal() {
    setEditingId(null);
    setSelectedRecipeId(String(recipeOptions[0]?.id || 1));
    setRating(5);
    setDifficultyFeel("Spot On");
    setNotes("");
    setTweak("");
    setPhotoPreview("");
    setFormError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    setModalOpen(true);
  }

  function openEditModal(exp) {
    setEditingId(exp.id);
    setSelectedRecipeId(String(exp.recipeId));
    setRating(exp.rating);
    setDifficultyFeel(exp.difficultyFeel);
    setNotes(exp.notes);
    setTweak(exp.tweak || "");
    setPhotoPreview(exp.imageUrl || "");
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
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSave(e) {
    e.preventDefault();
    if (notes.trim().length < 10) {
      setFormError("Share at least 10 characters about how your dish turned out.");
      return;
    }

    const chosenRecipe = recipeOptions.find(
      (r) => String(r.id) === String(selectedRecipeId),
    );
    const recipeTitle = chosenRecipe?.title || "CookConnect Dish";

    if (editingId) {
      setExperiences((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                recipeId: Number(selectedRecipeId),
                recipeTitle,
                rating,
                difficultyFeel,
                notes: notes.trim(),
                tweak: tweak.trim(),
                imageUrl: photoPreview || item.imageUrl,
              }
            : item,
        ),
      );
      setNotice("Updated your cooking experience!");
    } else {
      const created = {
        id: Date.now(),
        userId: user?.id ?? "me",
        authorName: user?.full_name || "CookConnect Chef",
        authorAvatar: user?.avatar_path || "",
        recipeId: Number(selectedRecipeId),
        recipeTitle,
        rating,
        difficultyFeel,
        createdAt: "Just now",
        notes: notes.trim(),
        tweak: tweak.trim(),
        imageUrl: photoPreview || "/images/hero-cooking.png",
        likes: 1,
        liked: true,
      };
      setExperiences((prev) => [created, ...prev]);
      setNotice(`Shared your "${recipeTitle}" cooking experience!`);
    }

    setModalOpen(false);
  }

  function toggleLike(id) {
    setExperiences((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              liked: !item.liked,
              likes: item.liked ? item.likes - 1 : item.likes + 1,
            }
          : item,
      ),
    );
  }

  function handleDelete(exp) {
    setExperiences((prev) => prev.filter((item) => item.id !== exp.id));
    setConfirmDeleteId(null);
    setNotice(`Removed cooking experience for "${exp.recipeTitle}".`);
  }

  return (
    <div className="flex flex-col gap-6">
      <Alert type="success">{notice}</Alert>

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
      {filteredExperiences.length === 0 ? (
        <div className="rounded-xl border border-[#e3e1eb] bg-[#faf9f6] p-10 text-center">
          <p className="font-display text-lg font-semibold text-[#1a1c1f]">
            No cooking experiences found
          </p>
          <p className="mt-1 text-sm text-[#464555]">
            Try clearing your filter or upload a photo of a dish you cooked!
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filteredExperiences.map((exp) => {
            const canManage =
              isAdmin ||
              (exp.userId !== null &&
                (exp.userId === user?.id || exp.userId === "me"));

            return (
              <article
                key={exp.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#e3e1eb] bg-white transition-shadow hover:shadow-md"
              >
                <div className="relative h-52 w-full overflow-hidden bg-[#f3f2ee]">
                  <img
                    src={exp.imageUrl}
                    alt={`${exp.recipeTitle} cooked by ${exp.authorName}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-[#1a1c1f] shadow-xs">
                    {exp.difficultyFeel}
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
                          full_name: exp.authorName,
                          avatar_path: exp.authorAvatar,
                        }}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-semibold text-[#1a1c1f]">
                          {exp.authorName}
                        </p>
                        <p className="text-xs text-[#777587]">{exp.createdAt}</p>
                      </div>
                    </div>

                    <Link
                      to={`/recipes/${exp.recipeId}`}
                      className="font-display text-lg font-bold leading-snug text-[#1a1c1f] transition-colors hover:text-brand-600"
                    >
                      {exp.recipeTitle}
                    </Link>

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
                        exp.liked
                          ? "bg-[#f0efff] text-brand-700"
                          : "bg-[#f3f3f7] text-[#464555] hover:text-brand-700"
                      }`}
                    >
                      <span
                        className="material-icons text-[16px]"
                        aria-hidden="true"
                      >
                        {exp.liked ? "favorite" : "favorite_border"}
                      </span>
                      <span>{exp.likes}</span>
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

                      <Link
                        to={`/recipes/${exp.recipeId}`}
                        className="font-semibold text-brand-700 hover:underline"
                      >
                        Recipe &rarr;
                      </Link>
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
                  className="h-10 cursor-pointer rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  {editingId ? "Save Changes" : "Post Experience"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
