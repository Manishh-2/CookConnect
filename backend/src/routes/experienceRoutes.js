import { Router } from "express";
import {
  createExperience,
  deleteExperience,
  getExperiences,
  likeExperience,
  updateExperience,
} from "../controllers/experienceController.js";
import { uploadExperienceImage } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";

const router = Router();

router.get("/", getExperiences);
router.post("/", uploadExperienceImage, checkFileSignature, createExperience);
router.put("/:id", uploadExperienceImage, checkFileSignature, updateExperience);
router.post("/:id/like", likeExperience);
router.delete("/:id", deleteExperience);

export default router;
