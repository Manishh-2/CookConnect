import { Router } from "express";
import {
  getRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  getRecipeReviews,
  getMyReviews,
  addRecipeReview,
  deleteRecipeReview,
} from "../controllers/recipeController.js";
import { uploadRecipeImage } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";

const router = Router();

router.get("/reviews/mine", getMyReviews);
router.get("/", getRecipes);
router.get("/:id/reviews", getRecipeReviews);
router.post("/:id/reviews", addRecipeReview);
router.delete("/:id/reviews/:reviewId", deleteRecipeReview);
router.get("/:id", getRecipeById);

router.post("/", uploadRecipeImage, checkFileSignature, createRecipe);
router.put("/:id", uploadRecipeImage, checkFileSignature, updateRecipe);
router.delete("/:id", deleteRecipe);

export default router;
