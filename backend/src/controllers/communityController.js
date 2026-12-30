import { AppError } from "../utils/AppError.js";
import {
  validateCommunityPost,
  validateCommunityReply,
} from "../utils/validator.js";
import { removeUpload } from "../utils/files.js";
import * as Community from "../models/communityModel.js";
import {
  clearChatIfInactive,
  findRecentMessages,
} from "../models/chatModel.js";

function parseId(value, label = "id") {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError(`Invalid ${label}`, 400);
  }
  return id;
}

function canManagePost(user, post) {
  if (!user || !post) return false;
  return user.role === "admin" || (post.user_id && post.user_id === user.id);
}

async function cleanupCommunityImage(imageUrl) {
  if (typeof imageUrl === "string" && imageUrl.startsWith("community/")) {
    await removeUpload(imageUrl);
  }
}

export async function getPosts(req, res) {
  const { topic, search } = req.query;
  const posts = await Community.findAllPosts({ topic, search });
  res.json(posts);
}

export async function getPostById(req, res) {
  const post = await Community.findPostById(parseId(req.params.id, "post id"));
  if (!post) {
    throw new AppError("Discussion not found", 404);
  }
  res.json(post);
}

export async function createPost(req, res) {
  const uploadedPath = req.file ? `community/${req.file.filename}` : null;

  try {
    const error = validateCommunityPost(req.body);
    if (error) {
      throw new AppError(error, 400);
    }

    const post = await Community.createPost({
      userId: req.user?.id ?? null,
      authorName: req.user?.full_name || "CookConnect Chef",
      topic: req.body.topic.trim(),
      title: req.body.title.trim(),
      body: req.body.body.trim(),
      imageUrl: uploadedPath || (req.body.imageUrl?.trim() || null),
    });

    res.status(201).json(post);
  } catch (err) {
    await cleanupCommunityImage(uploadedPath);
    throw err;
  }
}

export async function updatePost(req, res) {
  const uploadedPath = req.file ? `community/${req.file.filename}` : null;

  try {
    const id = parseId(req.params.id, "post id");
    const existing = await Community.findPostById(id);
    if (!existing) {
      throw new AppError("Discussion not found", 404);
    }
    if (!canManagePost(req.user, existing)) {
      throw new AppError("You can only edit your own discussions", 403);
    }

    const error = validateCommunityPost(req.body);
    if (error) {
      throw new AppError(error, 400);
    }

    const nextImage = uploadedPath ?? existing.image_url;
    const updated = await Community.updatePost(id, {
      topic: req.body.topic.trim(),
      title: req.body.title.trim(),
      body: req.body.body.trim(),
      imageUrl: nextImage,
    });

    if (uploadedPath && existing.image_url !== uploadedPath) {
      await cleanupCommunityImage(existing.image_url);
    }

    res.json(updated);
  } catch (err) {
    await cleanupCommunityImage(uploadedPath);
    throw err;
  }
}

export async function deletePost(req, res) {
  const id = parseId(req.params.id, "post id");
  const existing = await Community.findPostById(id);
  if (!existing) {
    throw new AppError("Discussion not found", 404);
  }
  if (!canManagePost(req.user, existing)) {
    throw new AppError("You can only delete your own discussions", 403);
  }

  await Community.removePost(id);
  await cleanupCommunityImage(existing.image_url);
  res.json({ message: "Discussion deleted" });
}

export async function addReply(req, res) {
  const postId = parseId(req.params.id, "post id");
  const post = await Community.findPostById(postId);
  if (!post) {
    throw new AppError("Discussion not found", 404);
  }

  const error = validateCommunityReply(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const reply = await Community.createReply({
    postId,
    userId: req.user?.id ?? null,
    authorName: req.user?.full_name || "CookConnect Chef",
    text: req.body.text.trim(),
  });

  res.status(201).json(reply);
}

export async function deleteReply(req, res) {
  const postId = parseId(req.params.id, "post id");
  const replyId = parseId(req.params.replyId, "reply id");

  const post = await Community.findPostById(postId);
  if (!post) {
    throw new AppError("Discussion not found", 404);
  }

  const reply = await Community.findReplyById(replyId);
  if (!reply || reply.post_id !== postId) {
    throw new AppError("Reply not found", 404);
  }

  const allowed =
    req.user.role === "admin" ||
    (reply.user_id && reply.user_id === req.user.id) ||
    (post.user_id && post.user_id === req.user.id);
  if (!allowed) {
    throw new AppError("You do not have permission to remove this reply", 403);
  }

  await Community.removeReply(replyId);
  res.json({ message: "Reply removed" });
}

export async function getChatHistory(req, res) {
  await clearChatIfInactive(60);
  const messages = await findRecentMessages(50);
  res.json(messages);
}
