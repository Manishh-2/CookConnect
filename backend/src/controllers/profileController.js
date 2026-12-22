import { AppError } from "../utils/AppError.js";
import { setAvatar, updateUserProfile } from "../models/userModel.js";
import { removeUpload } from "../utils/files.js";

export async function getProfile(req, res) {
  res.json({ user: req.user });
}

export async function updateProfile(req, res) {
  const fullName = (req.body?.fullName ?? req.body?.full_name ?? "").trim();
  const bio = typeof req.body?.bio === "string" ? req.body.bio.trim() : "";
  const location =
    typeof req.body?.location === "string" ? req.body.location.trim() : "";

  if (fullName.length < 2 || fullName.length > 100) {
    throw new AppError("Full name must be between 2 and 100 characters", 400);
  }
  if (bio.length > 250) {
    throw new AppError("Bio must be at most 250 characters", 400);
  }
  if (location.length > 120) {
    throw new AppError("Location must be at most 120 characters", 400);
  }

  const user = await updateUserProfile(req.user.id, {
    fullName,
    bio,
    location,
  });
  res.json({ message: "Profile updated successfully", user });
}

export async function updateAvatar(req, res) {
  if (!req.file) {
    throw new AppError("Choose an image to upload", 400);
  }

  const newPath = `avatars/${req.file.filename}`;
  const oldPath = req.user.avatar_path;

  try {
    const user = await setAvatar(req.user.id, newPath);
    await removeUpload(oldPath);
    res.json({ message: "Profile picture updated", user });
  } catch (error) {
    await removeUpload(newPath);
    throw error;
  }
}

export async function deleteAvatar(req, res) {
  if (req.user.role !== "admin") {
    throw new AppError(
      "Profile picture is mandatory for users. Upload a new photo to replace it.",
      400,
    );
  }

  const oldPath = req.user.avatar_path;
  const user = await setAvatar(req.user.id, null);
  await removeUpload(oldPath);
  res.json({ message: "Profile picture removed", user });
}
