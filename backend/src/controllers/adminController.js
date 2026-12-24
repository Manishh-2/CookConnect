import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import {
  createUser,
  deleteUserById,
  findAllUsers,
  findByEmail,
} from "../models/userModel.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid user id", 400);
  }
  return id;
}

export async function getUsers(req, res) {
  const users = await findAllUsers();
  res.json({ users });
}

export async function createUserByAdmin(req, res) {
  const fullName = String(req.body?.fullName || "").trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  const role = req.body?.role === "admin" ? "admin" : "user";

  if (fullName.length < 2) {
    throw new AppError("Full name must be at least 2 characters", 400);
  }
  if (!EMAIL_REGEX.test(email)) {
    throw new AppError("Please enter a valid email address", 400);
  }
  if (password.length < 8) {
    throw new AppError("Password must be at least 8 characters", 400);
  }

  const existing = await findByEmail(email);
  if (existing) {
    throw new AppError("An account with this email already exists", 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await createUser(fullName, email, passwordHash, null, role);

  res.status(201).json({ message: "User created", user });
}

export async function deleteUser(req, res) {
  const id = parseId(req.params.id);
  if (id === req.user.id) {
    throw new AppError("You cannot delete your own admin account", 400);
  }

  const user = await deleteUserById(id);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  res.json({ message: "User deleted", user });
}
