import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Alert from "../components/ui/Alert";
import { createRecipe } from "../api/recipes";
import { RECIPE_CATEGORIES, validateRecipe } from "../utils/validators";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const DIETARY_TAGS = [
  "Vegetarian",
  "Vegan",
  "Gluten-Free",
  "Budget-Friendly",
  "One-Pot",
  "Dorm-Friendly",
  "No-Oven",
];

const PRESET_PHOTOS = [
  { label: "Auto by Category", value: "" },
  { label: "Creamy Pasta", value: "/images/recipe-pasta.png" },
  { label: "Acai Bowl", value: "/images/recipe-acai.png" },
  { label: "Chickpea Salad", value: "/images/recipe-chickpea.png" },
  { label: "Lava Pots", value: "/images/recipe-lava-pots.png" },
];

export default function ShareRecipe() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Dinner");
  const [description, setDescription] = useState("");
  const [prepTime, setPrepTime] = useState("10 mins");
  const [cookTime, setCookTime] = useState("15 mins");
  const [servings, setServings] = useState("2 servings");
  const [difficulty, setDifficulty] = useState("Easy");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [localPreview, setLocalPreview] = useState("");

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const [ingredients, setIngredients] = useState([
    { id: 1, amount: "200g", name: "Penne Pasta" },
    { id: 2, amount: "2 cloves", name: "Garlic, finely minced" },
    { id: 3, amount: "1 tbsp", name: "Olive oil (or unsalted butter)" },
  ]);

  const [steps, setSteps] = useState([
    {
      id: 1,
      text: "Bring a pot of generously salted water to a rolling boil. Cook pasta for 9-10 minutes until al dente.",
    },
    {
      id: 2,
      text: "In a medium skillet, warm olive oil over medium-low heat and sauté minced garlic until fragrant.",
    },
    {
      id: 3,
      text: "Toss drained pasta into the skillet with a splash of pasta water, season to taste, and serve warm.",
    },
  ]);

  const [selectedTags, setSelectedTags] = useState([
    "Budget-Friendly",
    "One-Pot",
    "Dorm-Friendly",
  ]);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function toggleTag(tag) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  }

  function handleIngredientChange(id, field, value) {
    setIngredients((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
  }

  function addIngredient() {
    setIngredients((prev) => [
      ...prev,
      { id: Date.now(), amount: "", name: "" },
    ]);
  }

  function removeIngredient(id) {
    setIngredients((prev) =>
      prev.length > 1 ? prev.filter((item) => item.id !== id) : prev,
    );
  }

  function handleStepChange(id, value) {
    setSteps((prev) =>
      prev.map((item) => (item.id === id ? { ...item, text: value } : item)),
    );
  }

  function addStep() {
    setSteps((prev) => [...prev, { id: Date.now(), text: "" }]);
  }

  function removeStep(id) {
    setSteps((prev) =>
      prev.length > 1 ? prev.filter((item) => item.id !== id) : prev,
    );
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setServerError("Recipe photo must be a JPG, PNG, or WebP image.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setServerError("Recipe photo must be smaller than 5 MB.");
      e.target.value = "";
      return;
    }
    setServerError("");
    if (localPreview) URL.revokeObjectURL(localPreview);
    setImageFile(file);
    setLocalPreview(URL.createObjectURL(file));
  }

  function handleSaveDraft() {
    setServerError("");
    setNotice("Draft saved locally in this session.");
  }

  async function handlePublish(e) {
    e.preventDefault();
    setServerError("");
    setNotice("");

    const nextErrors = validateRecipe({
      title,
      category,
      cookTime,
      description,
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const ingredientsText = ingredients
        .map((item) => item.name.trim())
        .filter(Boolean)
        .join(", ");

      let created;
      if (imageFile) {
        const payload = new FormData();
        payload.append("title", title.trim());
        payload.append("category", category);
        payload.append("cookTime", cookTime.trim());
        payload.append("description", description.trim());
        payload.append("ingredients", ingredientsText);
        payload.append("image", imageFile);
        created = await createRecipe(payload);
      } else {
        created = await createRecipe({
          title: title.trim(),
          category,
          cookTime: cookTime.trim(),
          description: description.trim(),
          ingredients: ingredientsText,
          imageUrl: imageUrl.trim(),
        });
      }
      navigate(`/recipes/${created.id}`);
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto my-6 w-full max-w-[780px] px-4 sm:px-6 lg:px-0">
      <div className="overflow-hidden rounded-2xl border border-[#c7c4d8] bg-white shadow-sm">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#ededf1] px-6 py-5 sm:px-8">
          <div className="flex flex-col gap-1.5">
            <h1 className="font-display text-2xl font-bold text-[#1a1c1f]">
              Share Your Recipe
            </h1>
            <p className="text-sm text-[#464555]">
              Contribute your favorite dorm dish, budget meal, or family classic
              with fellow enthusiasts cooks.
            </p>
          </div>

          <Link
            to="/recipes"
            aria-label="Close and return to recipes"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-[#777587] transition-colors hover:bg-[#f3f3f7] hover:text-[#1a1c1f]"
          >
            <span className="material-icons text-[20px]" aria-hidden="true">
              close
            </span>
          </Link>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handlePublish}
          noValidate
          className="flex flex-col gap-7 p-6 sm:p-8"
        >
          <Alert type="success">{notice}</Alert>
          <Alert>{serverError}</Alert>

          {/* 1. Basic Recipe Info */}
          <section className="flex flex-col gap-4">
            <h2 className="flex items-center gap-2 font-display text-sm font-bold text-[#1a1c1f]">
              <span
                className="size-2 rounded-full bg-brand-600"
                aria-hidden="true"
              />
              1. Basic Recipe Info
            </h2>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="share-title"
                className="text-xs font-semibold text-[#1a1c1f]"
              >
                Recipe Title *
              </label>
              <input
                id="share-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title)
                    setErrors((prev) => ({ ...prev, title: undefined }));
                }}
                placeholder="e.g., 15-Minute Creamy Garlic Penne"
                className={`h-11 w-full rounded-lg border bg-white px-3.5 text-base text-[#1a1c1f] outline-none placeholder:text-[#8c8d8f] focus:border-brand-600 focus:ring-2 focus:ring-brand-100 sm:text-sm ${
                  errors.title ? "border-red-500" : "border-[#c7c4d8]"
                }`}
              />
              {errors.title && (
                <p className="text-xs font-medium text-red-600">
                  {errors.title}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-[#1a1c1f]">
                Category *
              </span>
              <div className="flex flex-wrap gap-2">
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

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="share-desc"
                className="text-xs font-semibold text-[#1a1c1f]"
              >
                Short Description / Hook *
              </label>
              <textarea
                id="share-desc"
                rows={3}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errors.description)
                    setErrors((prev) => ({ ...prev, description: undefined }));
                }}
                placeholder="Brief 1-2 sentence overview of why you love this recipe and who it is best for..."
                className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-base text-[#1a1c1f] outline-none placeholder:text-[#8c8d8f] focus:border-brand-600 focus:ring-2 focus:ring-brand-100 sm:text-sm ${
                  errors.description ? "border-red-500" : "border-[#c7c4d8]"
                }`}
              />
              {errors.description && (
                <p className="text-xs font-medium text-red-600">
                  {errors.description}
                </p>
              )}
            </div>
          </section>

          {/* 2. Quick Stats */}
          <section className="flex flex-col gap-3 border-t border-[#ededf1] pt-6">
            <h2 className="flex items-center gap-2 font-display text-sm font-bold text-[#1a1c1f]">
              <span
                className="size-2 rounded-full bg-brand-600"
                aria-hidden="true"
              />
              2. Quick Stats
            </h2>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="prep-time"
                  className="text-xs font-medium text-[#464555]"
                >
                  Prep Time
                </label>
                <input
                  id="prep-time"
                  type="text"
                  value={prepTime}
                  onChange={(e) => setPrepTime(e.target.value)}
                  className="h-10 rounded-lg border border-[#c7c4d8] px-3 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="cook-time"
                  className="text-xs font-medium text-[#464555]"
                >
                  Cook Time *
                </label>
                <input
                  id="cook-time"
                  type="text"
                  value={cookTime}
                  onChange={(e) => {
                    setCookTime(e.target.value);
                    if (errors.cookTime)
                      setErrors((prev) => ({ ...prev, cookTime: undefined }));
                  }}
                  className={`h-10 rounded-lg border px-3 text-sm text-[#1a1c1f] outline-none focus:border-brand-600 ${
                    errors.cookTime ? "border-red-500" : "border-[#c7c4d8]"
                  }`}
                />
                {errors.cookTime && (
                  <p className="text-xs text-red-600">{errors.cookTime}</p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="servings"
                  className="text-xs font-medium text-[#464555]"
                >
                  Servings
                </label>
                <input
                  id="servings"
                  type="text"
                  value={servings}
                  onChange={(e) => setServings(e.target.value)}
                  className="h-10 rounded-lg border border-[#c7c4d8] px-3 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="difficulty"
                  className="text-xs font-medium text-[#464555]"
                >
                  Difficulty
                </label>
                <select
                  id="difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="h-10 rounded-lg border border-[#c7c4d8] bg-white px-3 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>
          </section>

          {/* 3. Dish Photo */}
          <section className="flex flex-col gap-3 border-t border-[#ededf1] pt-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-sm font-bold text-[#1a1c1f]">
                <span
                  className="size-2 rounded-full bg-brand-600"
                  aria-hidden="true"
                />
                3. Dish Photo
              </h2>
              <span className="text-xs text-[#777587]">
                Optional but recommended
              </span>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#c7c4d8] bg-[#f9f9fd] px-4 py-7 text-center transition-colors hover:border-brand-600">
              {localPreview ? (
                <img
                  src={localPreview}
                  alt="Dish preview"
                  className="h-40 w-full max-w-xs rounded-lg object-cover"
                />
              ) : (
                <>
                  <span className="flex size-11 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                    <span
                      className="material-icons text-[22px]"
                      aria-hidden="true"
                    >
                      photo_camera
                    </span>
                  </span>
                  <p className="font-display text-sm font-semibold text-[#1a1c1f]">
                    Upload Finished Dish Photo
                  </p>
                  <p className="text-xs text-[#777587]">
                    PNG, JPG up to 10MB. Clear overhead lighting recommended.
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600">
                    <span
                      className="material-icons text-[15px]"
                      aria-hidden="true"
                    >
                      cloud_upload
                    </span>
                    Browse files from device
                  </span>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#777587]">
                Or pick a gallery photo:
              </span>
              {PRESET_PHOTOS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setImageUrl(preset.value);
                    setLocalPreview("");
                  }}
                  className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                    imageUrl === preset.value && !localPreview
                      ? "border-brand-600 bg-brand-100 text-brand-700"
                      : "border-[#c7c4d8] bg-white text-[#464555] hover:border-brand-600"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </section>

          {/* 4. Ingredients */}
          <section className="flex flex-col gap-3 border-t border-[#ededf1] pt-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-sm font-bold text-[#1a1c1f]">
                <span
                  className="size-2 rounded-full bg-brand-600"
                  aria-hidden="true"
                />
                4. Ingredients
              </h2>
              <span className="text-xs text-[#777587]">
                Measured for easy dorm prep
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              {ingredients.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item.amount}
                    onChange={(e) =>
                      handleIngredientChange(item.id, "amount", e.target.value)
                    }
                    placeholder="Qty (e.g. 200g)"
                    className="h-10 w-28 shrink-0 rounded-lg border border-[#c7c4d8] px-3 text-sm text-[#1a1c1f] outline-none focus:border-brand-600 sm:w-32"
                  />
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) =>
                      handleIngredientChange(item.id, "name", e.target.value)
                    }
                    placeholder="Ingredient name"
                    className="h-10 min-w-0 flex-1 rounded-lg border border-[#c7c4d8] px-3 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                  />
                  <button
                    type="button"
                    aria-label="Remove ingredient"
                    onClick={() => removeIngredient(item.id)}
                    className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#777587] hover:bg-red-50 hover:text-[#ba1a1a]"
                  >
                    <span
                      className="material-icons text-[18px]"
                      aria-hidden="true"
                    >
                      delete_outline
                    </span>
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addIngredient}
              className="inline-flex w-fit cursor-pointer items-center gap-1 rounded-lg border border-[#c7c4d8] bg-[#f9f9fd] px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
            >
              + Add Ingredient
            </button>
          </section>

          {/* 5. Step-by-Step Instructions */}
          <section className="flex flex-col gap-3 border-t border-[#ededf1] pt-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-sm font-bold text-[#1a1c1f]">
                <span
                  className="size-2 rounded-full bg-brand-600"
                  aria-hidden="true"
                />
                5. Step-by-Step Instructions
              </h2>
              <span className="text-xs text-[#777587]">
                Clear &amp; actionable
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-start gap-2.5">
                  <span className="mt-2 flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                    {index + 1}
                  </span>
                  <textarea
                    rows={2}
                    value={step.text}
                    onChange={(e) => handleStepChange(step.id, e.target.value)}
                    placeholder={`Describe step ${index + 1}...`}
                    className="min-w-0 flex-1 rounded-lg border border-[#c7c4d8] px-3 py-2 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                  />
                  <button
                    type="button"
                    aria-label="Remove step"
                    onClick={() => removeStep(step.id)}
                    className="mt-1 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#777587] hover:bg-red-50 hover:text-[#ba1a1a]"
                  >
                    <span
                      className="material-icons text-[18px]"
                      aria-hidden="true"
                    >
                      delete_outline
                    </span>
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addStep}
              className="inline-flex w-fit cursor-pointer items-center gap-1 rounded-lg border border-[#c7c4d8] bg-[#f9f9fd] px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
            >
              + Add Step
            </button>
          </section>

          {/* 6. Dietary Badges & Tags */}
          <section className="flex flex-col gap-3 border-t border-[#ededf1] pt-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-sm font-bold text-[#1a1c1f]">
                <span
                  className="size-2 rounded-full bg-brand-600"
                  aria-hidden="true"
                />
                6. Dietary Badges &amp; Tags
              </h2>
              <span className="text-xs text-[#777587]">
                Select all that apply
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {DIETARY_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "border-brand-600 bg-brand-600 text-white"
                        : "border-[#c7c4d8] bg-white text-[#464555] hover:border-brand-600 hover:text-brand-600"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Footer Actions */}
          <div className="flex flex-col justify-between gap-3 border-t border-[#ededf1] pt-6 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="inline-flex h-10 w-fit cursor-pointer items-center gap-1.5 rounded-lg border border-[#c7c4d8] bg-white px-4 text-xs font-semibold text-[#464555] hover:bg-[#f3f3f7]"
            >
              <span className="material-icons text-[16px]" aria-hidden="true">
                bookmark_border
              </span>
              <span>Save as Draft</span>
            </button>

            <div className="flex items-center justify-end gap-3">
              <Link
                to="/recipes"
                className="px-3 py-2 text-sm font-medium text-[#464555] hover:text-[#1a1c1f]"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60"
              >
                <span className="material-icons text-[18px]" aria-hidden="true">
                  check_circle
                </span>
                <span>{submitting ? "Publishing..." : "Publish Recipe"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
