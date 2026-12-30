import { Router } from "express";
import {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  addReply,
  deleteReply,
  getChatHistory,
} from "../controllers/communityController.js";
import { uploadCommunityImage } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";

const router = Router();

router.get("/chat", getChatHistory);
router.get("/", getPosts);
router.get("/:id", getPostById);
router.post("/", uploadCommunityImage, checkFileSignature, createPost);
router.put("/:id", uploadCommunityImage, checkFileSignature, updatePost);
router.delete("/:id", deletePost);
router.post("/:id/replies", addReply);
router.delete("/:id/replies/:replyId", deleteReply);

export default router;
