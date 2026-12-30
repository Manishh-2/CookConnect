import { Router } from "express";
import { requireRole } from "../middleware/authMiddleware.js";
import {
  deleteReport,
  getReports,
  submitReport,
  updateReport,
} from "../controllers/moderationController.js";

const router = Router();

// Any authenticated member can submit a report (chat, profile picture, post, review)
router.post("/reports", submitReport);

// Admin moderation queue management
router.get("/", requireRole("admin"), getReports);
router.patch("/:id", requireRole("admin"), updateReport);
router.delete("/:id", requireRole("admin"), deleteReport);

export default router;
