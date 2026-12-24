import { AppError } from "../utils/AppError.js";
import { validateRecipe } from "../utils/validator.js";
import { removeUpload } from "../utils/files.js";
import * as Recipe from "../models/recipeModel.js";

const DEFAULT_CATEGORY_IMAGES = {
  Breakfast: "/images/recipe-acai.png",
  Lunch: "/images/recipe-chickpea.png",
  Dinner: "/images/recipe-pasta.png",
  Snacks: "/images/hero-cooking.png",
  Desserts: "/images/recipe-lava-pots.png",
};

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid recipe id", 400);
  }
  return id;
}

function getImageUrl(body, category, uploadedPath, fallbackUrl = "") {
  if (uploadedPath) return uploadedPath;
  const raw = (body?.imageUrl ?? body?.image_url ?? "").trim();
  return (
    raw ||
    fallbackUrl ||
    DEFAULT_CATEGORY_IMAGES[category] ||
    "/images/recipe-pasta.png"
  );
}

function parseIngredients(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) =>
        typeof item === "string"
          ? item.trim()
          : `${item?.amount || ""} ${item?.name || ""}`.trim(),
      )
      .filter(Boolean)
      .join(", ");
  }
  return typeof value === "string" ? value.trim() : "";
}

function canManageRecipe(user, recipe) {
  if (!user || !recipe) return false;
  return user.role === "admin" || (recipe.user_id && recipe.user_id === user.id);
}

async function cleanupUploadedRecipeImage(imageUrl) {
  if (typeof imageUrl === "string" && imageUrl.startsWith("recipes/")) {
    await removeUpload(imageUrl);
  }
}

export async function getRecipes(req, res) {
  const { category, search } = req.query;
  const recipes = await Recipe.findAll({ category, search });
  res.json(recipes);
}

export async function getRecipeById(req, res) {
  const recipe = await Recipe.findById(parseId(req.params.id));
  if (!recipe) {
    throw new AppError("Recipe not found", 404);
  }
  res.json(recipe);
}

export async function createRecipe(req, res) {
  const uploadedPath = req.file ? `recipes/${req.file.filename}` : null;

  try {
    const error = validateRecipe(req.body);
    if (error) {
      throw new AppError(error, 400);
    }

    const title = req.body.title.trim();
    const category = req.body.category.trim();
    const cookTime = (req.body.cookTime ?? req.body.cook_time).trim();
    const description = req.body.description.trim();
    const ingredients = parseIngredients(req.body.ingredients);
    const authorName = req.user?.full_name || "CookConnect Chef";
    const imageUrl = getImageUrl(req.body, category, uploadedPath);

    const recipe = await Recipe.create({
      userId: req.user?.id ?? null,
      title,
      category,
      cookTime,
      description,
      ingredients,
      authorName,
      imageUrl,
    });
    res.status(201).json(recipe);
  } catch (err) {
    await cleanupUploadedRecipeImage(uploadedPath);
    if (err.code === "23505") {
      throw new AppError(
        "A recipe with this title and category already exists",
        409,
      );
    }
    throw err;
  }
}

export async function updateRecipe(req, res) {
  const uploadedPath = req.file ? `recipes/${req.file.filename}` : null;

  try {
    const id = parseId(req.params.id);
    const existing = await Recipe.findById(id);
    if (!existing) {
      throw new AppError("Recipe not found", 404);
    }
    if (!canManageRecipe(req.user, existing)) {
      throw new AppError("You can only edit your own recipes", 403);
    }

    const error = validateRecipe(req.body);
    if (error) {
      throw new AppError(error, 400);
    }

    const title = req.body.title.trim();
    const category = req.body.category.trim();
    const cookTime = (req.body.cookTime ?? req.body.cook_time).trim();
    const description = req.body.description.trim();
    const ingredients =
      req.body.ingredients !== undefined
        ? parseIngredients(req.body.ingredients)
        : existing.ingredients || "";
    const imageUrl = getImageUrl(
      req.body,
      category,
      uploadedPath,
      existing.image_url,
    );

    const recipe = await Recipe.update(id, {
      title,
      category,
      cookTime,
      description,
      ingredients,
      imageUrl,
    });

    if (uploadedPath && existing.image_url !== uploadedPath) {
      await cleanupUploadedRecipeImage(existing.image_url);
    }

    res.json(recipe);
  } catch (err) {
    await cleanupUploadedRecipeImage(uploadedPath);
    if (err.code === "23505") {
      throw new AppError(
        "A recipe with this title and category already exists",
        409,
      );
    }
    throw err;
  }
}

export async function deleteRecipe(req, res) {
  const id = parseId(req.params.id);
  const existing = await Recipe.findById(id);
  if (!existing) {
    throw new AppError("Recipe not found", 404);
  }
  if (!canManageRecipe(req.user, existing)) {
    throw new AppError("You can only delete your own recipes", 403);
  }

  const recipe = await Recipe.remove(id);
  await cleanupUploadedRecipeImage(existing.image_url);
  res.json({ message: "Recipe deleted", recipe });
}
