import { useEffect, useMemo, useState } from "react";
import Alert from "../components/ui/Alert";
import { useDebounce } from "../hooks/useDebounce";
import { getRecipes } from "../api/recipes";

const INITIAL_CATEGORIES = [
  {
    id: 1,
    name: "Breakfast",
    slug: "breakfast",
    subtitle: "Quick mornings",
    description:
      "Fast energizers, smoothie bowls, egg dishes, and dorm-friendly morning staples.",
    iconUrl: "/icons/breakfast.svg",
    status: "Active",
  },
  {
    id: 2,
    name: "Lunch",
    slug: "lunch",
    subtitle: "Midday fuel",
    description:
      "Fresh grain bowls, wraps, salads, and packable midday meals under 20 minutes.",
    iconUrl: "/icons/lunch.svg",
    status: "Active",
  },
  {
    id: 3,
    name: "Dinner",
    slug: "dinner",
    subtitle: "Comfort meals",
    description:
      "Hearty one-pan pastas, stir-fries, curries, and weeknight student classics.",
    iconUrl: "/icons/dinner.svg",
    status: "Active",
  },
  {
    id: 4,
    name: "Snacks",
    slug: "snacks",
    subtitle: "Study bites",
    description:
      "Crunchy air-fryer bites, quick dips, and late-night fuel with minimal cleanup.",
    iconUrl: "/icons/snacks.svg",
    status: "Active",
  },
  {
    id: 5,
    name: "Desserts",
    slug: "desserts",
    subtitle: "Sweet treats",
    description:
      "Mug cakes, molten lava pots, no-bake treats, and easy weekend bakes.",
    iconUrl: "/icons/desserts.svg",
    status: "Active",
  },
];

const ICON_CHOICES = [
  { label: "Breakfast Pan", value: "/icons/breakfast.svg" },
  { label: "Salad Bowl", value: "/icons/lunch.svg" },
  { label: "Cooking Pot", value: "/icons/dinner.svg" },
  { label: "Snack Bite", value: "/icons/snacks.svg" },
  { label: "Dessert Slice", value: "/icons/desserts.svg" },
];

function slugify(text = "") {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const EMPTY_FORM = {
  name: "",
  subtitle: "",
  description: "",
  iconUrl: "/icons/dinner.svg",
  status: "Active",
};

export default function AdminCategories() {
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [recipeCounts, setRecipeCounts] = useState({});
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [notice, setNotice] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  const debouncedSearch = useDebounce(search, 200);

  useEffect(() => {
    let ignore = false;
    getRecipes()
      .then((data) => {
        if (ignore || !Array.isArray(data)) return;
        const counts = {};
        for (const recipe of data) {
          const key = (recipe.category || "").trim().toLowerCase();
          counts[key] = (counts[key] || 0) + 1;
        }
        setRecipeCounts(counts);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  const filteredCategories = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return categories.filter((cat) => {
      if (statusFilter !== "All" && cat.status !== statusFilter) return false;
      if (!q) return true;
      return (
        cat.name.toLowerCase().includes(q) ||
        cat.subtitle.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q)
      );
    });
  }, [categories, debouncedSearch, statusFilter]);

  function openCreateModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  }

  function openEditModal(cat) {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      subtitle: cat.subtitle,
      description: cat.description,
      iconUrl: cat.iconUrl,
      status: cat.status,
    });
    setFormError("");
    setModalOpen(true);
  }

  function handleSave(e) {
    e.preventDefault();
    const trimmedName = form.name.trim();
    if (trimmedName.length < 2) {
      setFormError("Category name must be at least 2 characters.");
      return;
    }

    const duplicate = categories.some(
      (cat) =>
        cat.id !== editingId &&
        cat.name.toLowerCase() === trimmedName.toLowerCase(),
    );
    if (duplicate) {
      setFormError(`Category "${trimmedName}" already exists.`);
      return;
    }

    if (editingId) {
      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === editingId
            ? {
                ...cat,
                name: trimmedName,
                slug: slugify(trimmedName),
                subtitle: form.subtitle.trim() || "Curated dishes",
                description:
                  form.description.trim() ||
                  "Community recipes grouped under this category.",
                iconUrl: form.iconUrl,
                status: form.status,
              }
            : cat,
        ),
      );
      setNotice(`Updated category "${trimmedName}".`);
    } else {
      const created = {
        id: Date.now(),
        name: trimmedName,
        slug: slugify(trimmedName),
        subtitle: form.subtitle.trim() || "Curated dishes",
        description:
          form.description.trim() ||
          "Community recipes grouped under this category.",
        iconUrl: form.iconUrl,
        status: form.status,
      };
      setCategories((prev) => [...prev, created]);
      setNotice(`Created category "${created.name}".`);
    }

    setModalOpen(false);
  }

  function handleToggleStatus(cat) {
    const nextStatus = cat.status === "Active" ? "Hidden" : "Active";
    setCategories((prev) =>
      prev.map((item) =>
        item.id === cat.id ? { ...item, status: nextStatus } : item,
      ),
    );
    setNotice(`Category "${cat.name}" marked as ${nextStatus}.`);
  }

  function handleDelete(cat) {
    setCategories((prev) => prev.filter((item) => item.id !== cat.id));
    setConfirmDeleteId(null);
    setNotice(`Deleted category "${cat.name}".`);
  }

  const activeCount = categories.filter((c) => c.status === "Active").length;

  return (
    <div className="mx-auto my-6 w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1760px]">
      <div className="flex flex-col gap-6 rounded-2xl bg-white p-5 sm:p-8">
        {/* Header */}
        <section className="flex flex-col justify-between gap-4 border-b border-[#e2e2e6] pb-6 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl font-bold text-[#1a1c1f] sm:text-4xl">
              Category Management
            </h1>
            <p className="text-sm text-[#464555] sm:text-base">
              Create, organize, and manage recipe categories shown across
              CookConnect.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-11 w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
          >
            <span className="material-icons text-[18px]" aria-hidden="true">
              add
            </span>
            <span>Add Category</span>
          </button>
        </section>

        <Alert type="success">{notice}</Alert>

        {/* Stats Row */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#e3e1eb] bg-[#faf9f6] p-5">
            <p className="text-xs font-medium text-[#777587]">
              Total Categories
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#1a1c1f]">
              {categories.length}
            </p>
          </div>
          <div className="rounded-xl border border-[#e3e1eb] bg-[#faf9f6] p-5">
            <p className="text-xs font-medium text-[#777587]">
              Active on Storefront
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-brand-700">
              {activeCount}
            </p>
          </div>
          <div className="rounded-xl border border-[#e3e1eb] bg-[#faf9f6] p-5">
            <p className="text-xs font-medium text-[#777587]">
              Hidden Categories
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#464555]">
              {categories.length - activeCount}
            </p>
          </div>
        </section>

        {/* Search & Status Toolbar */}
        <section className="flex flex-col gap-3 rounded-xl border border-[#c7c4d8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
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
              placeholder="Search categories by name or description..."
              className="h-11 w-full rounded-lg border border-[#c7c4d8] bg-white pr-4 pl-10 text-sm text-[#1a1c1f] outline-none placeholder:text-[#8c8d8f] focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
            />
          </div>

          <div className="flex items-center gap-2">
            {["All", "Active", "Hidden"].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  statusFilter === status
                    ? "bg-brand-600 text-white"
                    : "border border-[#d8d6e2] bg-white text-[#464555] hover:border-brand-600 hover:text-brand-600"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </section>

        {/* Categories Table */}
        <section className="overflow-hidden rounded-xl border border-[#c7c4d8] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#c7c4d8] bg-[#f3f3f7] text-xs font-semibold uppercase tracking-wide text-[#464555]">
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Description</th>
                  <th className="px-4 py-3.5">Recipes</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ededf1]">
                {filteredCategories.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-sm text-[#464555]"
                    >
                      No categories match your current filter.
                    </td>
                  </tr>
                ) : (
                  filteredCategories.map((cat) => {
                    const count = recipeCounts[cat.name.toLowerCase()] || 0;
                    return (
                      <tr
                        key={cat.id}
                        className="transition-colors hover:bg-[#f9f9fd]"
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#f3f3f7]">
                              <img
                                src={cat.iconUrl}
                                alt=""
                                width={22}
                                height={22}
                                className="size-5.5"
                              />
                            </span>
                            <div>
                              <p className="font-display text-sm font-bold text-[#1a1c1f]">
                                {cat.name}
                              </p>
                              <p className="text-xs text-[#777587]">
                                {cat.subtitle} &bull; /{cat.slug}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="max-w-md px-4 py-4 text-xs leading-relaxed text-[#464555]">
                          {cat.description}
                        </td>

                        <td className="px-4 py-4">
                          <span className="inline-flex rounded-full bg-[#f0efff] px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                            {count} {count === 1 ? "recipe" : "recipes"}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(cat)}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              cat.status === "Active"
                                ? "bg-[#ecfdf5] text-[#047857]"
                                : "bg-[#f3f3f7] text-[#666473]"
                            }`}
                          >
                            <span
                              className={`size-1.5 rounded-full ${
                                cat.status === "Active"
                                  ? "bg-[#10b981]"
                                  : "bg-[#9a98a6]"
                              }`}
                            />
                            {cat.status}
                          </button>
                        </td>

                        <td className="px-4 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(cat)}
                              className="cursor-pointer rounded-lg border border-[#c7c4d8] px-3 py-1.5 text-xs font-medium text-brand-700 hover:bg-brand-50"
                            >
                              Edit
                            </button>

                            {confirmDeleteId === cat.id ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(cat)}
                                  className="cursor-pointer rounded-lg bg-[#ba1a1a] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-red-800"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="cursor-pointer rounded-lg border border-[#c7c4d8] px-2.5 py-1.5 text-xs font-medium text-[#464555]"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(cat.id)}
                                className="cursor-pointer rounded-lg border border-[#ffdad6] px-3 py-1.5 text-xs font-medium text-[#ba1a1a] hover:bg-red-50"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Add / Edit Category Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cat-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#c7c4d8] bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#ededf1] px-6 py-4">
              <h2
                id="cat-modal-title"
                className="font-display text-lg font-bold text-[#1a1c1f]"
              >
                {editingId ? "Edit Category" : "Create New Category"}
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

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="cat-name"
                    className="text-sm font-medium text-[#1a1c1f]"
                  >
                    Category Name *
                  </label>
                  <input
                    id="cat-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="e.g., Vegan Bowls"
                    className="h-11 rounded-lg border border-[#c7c4d8] px-3.5 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="cat-subtitle"
                    className="text-sm font-medium text-[#1a1c1f]"
                  >
                    Short Subtitle
                  </label>
                  <input
                    id="cat-subtitle"
                    type="text"
                    value={form.subtitle}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        subtitle: e.target.value,
                      }))
                    }
                    placeholder="e.g., Plant-powered plates"
                    className="h-11 rounded-lg border border-[#c7c4d8] px-3.5 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="cat-icon"
                    className="text-sm font-medium text-[#1a1c1f]"
                  >
                    SVG Icon
                  </label>
                  <select
                    id="cat-icon"
                    value={form.iconUrl}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, iconUrl: e.target.value }))
                    }
                    className="h-11 rounded-lg border border-[#c7c4d8] bg-white px-3.5 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                  >
                    {ICON_CHOICES.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="cat-status"
                    className="text-sm font-medium text-[#1a1c1f]"
                  >
                    Visibility
                  </label>
                  <select
                    id="cat-status"
                    value={form.status}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, status: e.target.value }))
                    }
                    className="h-11 rounded-lg border border-[#c7c4d8] bg-white px-3.5 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                  >
                    <option value="Active">Active</option>
                    <option value="Hidden">Hidden</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="cat-desc"
                  className="text-sm font-medium text-[#1a1c1f]"
                >
                  Description
                </label>
                <textarea
                  id="cat-desc"
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Briefly describe what recipes belong in this category..."
                  className="rounded-lg border border-[#c7c4d8] p-3 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                />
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
                  {editingId ? "Save Changes" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
