import { Router } from "express";
import {
  getRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
} from "../controllers/recipeController.js";
import { requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getRecipes);
router.get("/:id", getRecipeById);

router.post("/", requireRole("admin"), createRecipe);
router.put("/:id", requireRole("admin"), updateRecipe);
router.delete("/:id", requireRole("admin"), deleteRecipe);

export default router;
