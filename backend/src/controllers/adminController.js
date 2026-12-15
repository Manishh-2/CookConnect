import { AppError } from "../utils/AppError.js";
import { deleteUserById, findAllUsers } from "../models/userModel.js";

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
