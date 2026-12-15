import { findAllUsers } from "../models/userModel.js";

export async function getUsers(req, res) {
  const users = await findAllUsers();
  res.json({ users });
}
