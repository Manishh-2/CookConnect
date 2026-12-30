import { AppError } from "../utils/AppError.js";
import * as Category from "../models/categoryModel.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid category id", 400);
  }
  return id;
}

function slugify(text = "") {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function getCategories(req, res) {
  const categories = await Category.findAllCategories();
  res.json(categories);
}

export async function createCategory(req, res) {
  const name = String(req.body?.name || "").trim();
  const subtitle =
    String(req.body?.subtitle || "").trim() || "Curated dishes";
  const description =
    String(req.body?.description || "").trim() ||
    "Community recipes grouped under this category.";
  const iconUrl =
    String(req.body?.iconUrl ?? req.body?.icon_url ?? "").trim() ||
    "/icons/dinner.svg";

  if (name.length < 2 || name.length > 60) {
    throw new AppError("Category name must be between 2 and 60 characters", 400);
  }

  const slug = slugify(name);
  if (!slug) {
    throw new AppError("Category name must include letters or numbers", 400);
  }

  try {
    const created = await Category.createCategory({
      name,
      slug,
      subtitle: subtitle.slice(0, 100),
      description,
      iconUrl,
    });
    res.status(201).json(created);
  } catch (err) {
    if (err.code === "23505") {
      throw new AppError(`Category "${name}" already exists`, 409);
    }
    throw err;
  }
}

export async function updateCategory(req, res) {
  const id = parseId(req.params.id);
  const existing = await Category.findCategoryById(id);
  if (!existing) {
    throw new AppError("Category not found", 404);
  }

  const name = String(req.body?.name || "").trim();
  const subtitle =
    String(req.body?.subtitle || "").trim() || existing.subtitle;
  const description =
    String(req.body?.description || "").trim() || existing.description;
  const iconUrl =
    String(req.body?.iconUrl ?? req.body?.icon_url ?? "").trim() ||
    existing.icon_url;

  if (name.length < 2 || name.length > 60) {
    throw new AppError("Category name must be between 2 and 60 characters", 400);
  }

  const slug = slugify(name);
  if (!slug) {
    throw new AppError("Category name must include letters or numbers", 400);
  }

  try {
    const updated = await Category.updateCategory(id, {
      name,
      slug,
      subtitle: subtitle.slice(0, 100),
      description,
      iconUrl,
    });
    res.json(updated);
  } catch (err) {
    if (err.code === "23505") {
      throw new AppError(`Category "${name}" already exists`, 409);
    }
    throw err;
  }
}

export async function deleteCategory(req, res) {
  const id = parseId(req.params.id);
  const deleted = await Category.removeCategory(id);
  if (!deleted) {
    throw new AppError("Category not found", 404);
  }
  res.json({ message: "Category deleted", category: deleted });
}
