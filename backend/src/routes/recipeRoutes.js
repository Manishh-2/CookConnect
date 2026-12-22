import { Router } from "express";
import {
  getRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
} from "../controllers/recipeController.js";
import { uploadRecipeImage } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";

const router = Router();

router.get("/", getRecipes);
router.get("/:id", getRecipeById);

router.post("/", uploadRecipeImage, checkFileSignature, createRecipe);
router.put("/:id", uploadRecipeImage, checkFileSignature, updateRecipe);
router.delete("/:id", deleteRecipe);

export default router;
