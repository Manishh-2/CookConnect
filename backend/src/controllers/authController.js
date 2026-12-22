import crypto from "crypto";
import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import {
  validateRegister,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
  validateChangePassword,
} from "../utils/validator.js";
import {
  signToken,
  COOKIE_NAME,
  getCookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import {
  createUser,
  findByEmail,
  updateUserPassword,
} from "../models/userModel.js";
import { removeUpload } from "../utils/files.js";
import {
  createPasswordResetToken,
  findValidResetToken,
  markResetTokenUsed,
} from "../models/passwordResetModel.js";

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;

function hashResetToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function register(req, res) {
  const avatarPath = req.file ? `avatars/${req.file.filename}` : null;

  try {
    const error = validateRegister(req.body);
    if (error) {
      throw new AppError(error, 400);
    }
    if (!avatarPath) {
      throw new AppError("Profile picture is required to create an account", 400);
    }

    const fullName = (req.body.fullName ?? req.body.full_name).trim();
    const email = req.body.email.trim().toLowerCase();
    const existing = await findByEmail(email);
    if (existing) {
      throw new AppError("Email already registered", 409);
    }

    const passwordHash = await bcrypt.hash(req.body.password, 10);
    const user = await createUser(fullName, email, passwordHash, avatarPath);
    res.status(201).json({ message: "Account created successfully", user });
  } catch (err) {
    await removeUpload(avatarPath);
    throw err;
  }
}

export async function login(req, res) {
  const error = validateLogin(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const email = req.body.email.trim().toLowerCase();
  const keepLoggedIn = Boolean(
    req.body.keepLoggedIn ?? req.body.keep_logged_in ?? req.body.rememberMe,
  );

  const user = await findByEmail(email);
  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;
  if (!user || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = signToken(user.id, keepLoggedIn);
  res.cookie(COOKIE_NAME, token, getCookieOptions(keepLoggedIn));
  res.json({
    message: "Logged in successfully",
    keepLoggedIn,
    user: {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      avatar_path: user.avatar_path,
      bio: user.bio,
      location: user.location,
      created_at: user.created_at,
    },
  });
}

export async function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out successfully" });
}

export async function me(req, res) {
  res.json({ user: req.user });
}

export async function forgotPassword(req, res) {
  const error = validateForgotPassword(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);

  const genericMessage =
    "If an account with that email exists, a password reset link has been sent.";

  if (!user) {
    return res.json({ message: genericMessage });
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashResetToken(rawToken);
  const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

  await createPasswordResetToken(user.id, tokenHash, expiresAt);

  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
  const resetUrl = `${clientUrl}/reset-password?token=${rawToken}`;

  if (process.env.NODE_ENV !== "production") {
    console.log(`[CookConnect] Password reset URL for ${email}: ${resetUrl}`);
    return res.json({
      message: genericMessage,
      resetToken: rawToken,
      resetUrl,
      expiresAt,
    });
  }

  res.json({ message: genericMessage });
}

export async function resetPassword(req, res) {
  const error = validateResetPassword(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const rawToken = req.body.token.trim();
  const newPassword =
    req.body.newPassword ?? req.body.new_password ?? req.body.password;

  const tokenRecord = await findValidResetToken(hashResetToken(rawToken));
  if (!tokenRecord) {
    throw new AppError("Reset token is invalid or has expired", 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await updateUserPassword(tokenRecord.user_id, passwordHash);
  await markResetTokenUsed(tokenRecord.id);

  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Password has been reset successfully. Please log in." });
}

export async function changePassword(req, res) {
  const error = validateChangePassword(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const currentPassword = req.body.currentPassword ?? req.body.current_password;
  const newPassword = req.body.newPassword ?? req.body.new_password;

  const user = await findByEmail(req.user.email);
  const passwordMatches = user
    ? await bcrypt.compare(currentPassword, user.password_hash)
    : false;
  if (!passwordMatches) {
    throw new AppError("Current password is incorrect", 401);
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await updateUserPassword(user.id, passwordHash);

  res.json({ message: "Password updated successfully" });
}
