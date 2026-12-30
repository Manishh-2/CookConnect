import { AppError } from "../utils/AppError.js";
import { removeUpload } from "../utils/files.js";
import * as Experience from "../models/experienceModel.js";
import * as Recipe from "../models/recipeModel.js";

const VALID_DIFFICULTIES = ["Super Easy", "Spot On", "Worth It", "Challenging"];

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid experience id", 400);
  }
  return id;
}

function canManage(user, exp) {
  if (!user || !exp) return false;
  return user.role === "admin" || (exp.user_id && exp.user_id === user.id);
}

async function cleanupExperienceImage(imageUrl) {
  if (typeof imageUrl === "string" && imageUrl.startsWith("experiences/")) {
    await removeUpload(imageUrl);
  }
}

export async function getExperiences(req, res) {
  const { recipeId, search, mine } = req.query;
  const userId = mine === "true" && req.user ? req.user.id : undefined;
  const rows = await Experience.findAllExperiences({
    recipeId: recipeId ? Number(recipeId) : undefined,
    search,
    userId,
  });
  res.json(rows);
}

export async function createExperience(req, res) {
  const uploadedPath = req.file ? `experiences/${req.file.filename}` : null;

  try {
    const notes = String(req.body?.notes || "").trim();
    const tweak = String(req.body?.tweak || "").trim();
    const rating = Number(req.body?.rating || 5);
    const difficultyFeel = VALID_DIFFICULTIES.includes(req.body?.difficultyFeel)
      ? req.body.difficultyFeel
      : "Spot On";
    const recipeId = req.body?.recipeId ? Number(req.body.recipeId) : null;

    if (notes.length < 10) {
      throw new AppError(
        "Share at least 10 characters about how your dish turned out",
        400,
      );
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new AppError("Rating must be between 1 and 5", 400);
    }

    let recipeTitle = String(req.body?.recipeTitle || "").trim();
    let resolvedRecipeId = null;
    if (Number.isInteger(recipeId) && recipeId > 0) {
      const recipe = await Recipe.findById(recipeId);
      if (recipe) {
        resolvedRecipeId = recipe.id;
        recipeTitle = recipe.title;
      }
    }
    if (!recipeTitle) {
      recipeTitle = "CookConnect Dish";
    }

    const created = await Experience.createExperience({
      userId: req.user?.id ?? null,
      recipeId: resolvedRecipeId,
      recipeTitle,
      authorName: req.user?.full_name || "CookConnect Chef",
      rating,
      difficultyFeel,
      notes,
      tweak,
      imageUrl: uploadedPath || "/images/hero-cooking.png",
    });

    res.status(201).json({
      ...created,
      author_avatar: req.user?.avatar_path || null,
    });
  } catch (err) {
    await cleanupExperienceImage(uploadedPath);
    throw err;
  }
}

export async function updateExperience(req, res) {
  const uploadedPath = req.file ? `experiences/${req.file.filename}` : null;

  try {
    const id = parseId(req.params.id);
    const existing = await Experience.findExperienceById(id);
    if (!existing) {
      throw new AppError("Cooking experience not found", 404);
    }
    if (!canManage(req.user, existing)) {
      throw new AppError("You can only edit your own cooking experiences", 403);
    }

    const notes = String(req.body?.notes || "").trim();
    const tweak = String(req.body?.tweak || "").trim();
    const rating = Number(req.body?.rating || existing.rating);
    const difficultyFeel = VALID_DIFFICULTIES.includes(req.body?.difficultyFeel)
      ? req.body.difficultyFeel
      : existing.difficulty_feel;
    const recipeId = req.body?.recipeId
      ? Number(req.body.recipeId)
      : existing.recipe_id;

    if (notes.length < 10) {
      throw new AppError(
        "Share at least 10 characters about how your dish turned out",
        400,
      );
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new AppError("Rating must be between 1 and 5", 400);
    }

    let recipeTitle = existing.recipe_title;
    let resolvedRecipeId = existing.recipe_id;
    if (Number.isInteger(recipeId) && recipeId > 0) {
      const recipe = await Recipe.findById(recipeId);
      if (recipe) {
        resolvedRecipeId = recipe.id;
        recipeTitle = recipe.title;
      }
    }

    const nextImage = uploadedPath ?? existing.image_url;
    const updated = await Experience.updateExperience(id, {
      recipeId: resolvedRecipeId,
      recipeTitle,
      rating,
      difficultyFeel,
      notes,
      tweak,
      imageUrl: nextImage,
    });

    if (uploadedPath && existing.image_url !== uploadedPath) {
      await cleanupExperienceImage(existing.image_url);
    }

    res.json({
      ...updated,
      author_avatar: existing.author_avatar || req.user?.avatar_path || null,
    });
  } catch (err) {
    await cleanupExperienceImage(uploadedPath);
    throw err;
  }
}

export async function likeExperience(req, res) {
  const id = parseId(req.params.id);
  const delta = req.body?.delta === -1 ? -1 : 1;
  const updated = await Experience.incrementLikes(id, delta);
  if (!updated) {
    throw new AppError("Cooking experience not found", 404);
  }
  res.json(updated);
}

export async function deleteExperience(req, res) {
  const id = parseId(req.params.id);
  const existing = await Experience.findExperienceById(id);
  if (!existing) {
    throw new AppError("Cooking experience not found", 404);
  }
  if (!canManage(req.user, existing)) {
    throw new AppError("You can only delete your own cooking experiences", 403);
  }

  await Experience.removeExperience(id);
  await cleanupExperienceImage(existing.image_url);
  res.json({ message: "Cooking experience deleted" });
}
