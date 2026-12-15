import { useState } from "react";
import Card from "../ui/Card";
import Input from "../ui/Input";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { RECIPE_CATEGORIES, validateRecipe } from "../../utils/validators";

const IMAGE_OPTIONS = [
  { label: "Auto (match category)", value: "" },
  { label: "Garlic Herb Pasta", value: "/images/recipe-pasta.png" },
  { label: "Berry Acai Bowl", value: "/images/recipe-acai.png" },
  { label: "Roasted Chickpea Salad", value: "/images/recipe-chickpea.png" },
  { label: "Chocolate Lava Pots", value: "/images/recipe-lava-pots.png" },
  { label: "Kitchen Illustration", value: "/images/hero-cooking.png" },
];

export default function RecipeForm({
  initial,
  title,
  submitLabel,
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    category: initial?.category ?? "Dinner",
    cookTime: initial?.cook_time ?? "",
    description: initial?.description ?? "",
    imageUrl: initial?.image_url ?? "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateRecipe(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        title: form.title.trim(),
        category: form.category,
        cookTime: form.cookTime.trim(),
        description: form.description.trim(),
        imageUrl: form.imageUrl.trim(),
      });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="p-6">
      <h2 className="font-display text-lg font-semibold text-[#1a1c1f]">
        {title}
      </h2>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-4 flex flex-col gap-4"
      >
        <Alert>{serverError}</Alert>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="recipe-title"
            name="title"
            label="Recipe Title"
            placeholder="e.g. Spicy Garlic Noodles"
            value={form.title}
            onChange={handleChange}
            error={errors.title}
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="recipe-category"
              className="text-sm font-medium text-[#1a1c1f]"
            >
              Category
            </label>
            <select
              id="recipe-category"
              name="category"
              value={form.category}
              onChange={handleChange}
              className={`h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-[#1a1c1f] outline-none transition-colors focus:border-brand-600 focus:ring-2 focus:ring-brand-100 ${
                errors.category ? "border-red-500" : "border-[#c7c4d8]"
              }`}
            >
              {RECIPE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="text-xs font-medium text-red-600">
                {errors.category}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="recipe-cook-time"
            name="cookTime"
            label="Cook Time"
            placeholder="e.g. 20 mins"
            value={form.cookTime}
            onChange={handleChange}
            error={errors.cookTime}
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="recipe-image"
              className="text-sm font-medium text-[#1a1c1f]"
            >
              Cover Image
            </label>
            <select
              id="recipe-image"
              name="imageUrl"
              value={form.imageUrl}
              onChange={handleChange}
              className="h-11 w-full rounded-lg border border-[#c7c4d8] bg-white px-3.5 text-sm text-[#1a1c1f] outline-none transition-colors focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
            >
              {IMAGE_OPTIONS.map((option) => (
                <option key={option.label} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="recipe-description"
            className="text-sm font-medium text-[#1a1c1f]"
          >
            Description
          </label>
          <textarea
            id="recipe-description"
            name="description"
            rows={3}
            placeholder="Describe key ingredients and what makes this dish special..."
            value={form.description}
            onChange={handleChange}
            className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#1a1c1f] outline-none transition-colors placeholder:text-[#8c8d8f] focus:border-brand-600 focus:ring-2 focus:ring-brand-100 ${
              errors.description ? "border-red-500" : "border-[#c7c4d8]"
            }`}
          />
          {errors.description && (
            <p className="text-xs font-medium text-red-600">
              {errors.description}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving..." : submitLabel}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
