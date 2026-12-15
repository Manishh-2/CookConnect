import { api } from "./client";

export function getAllUsers() {
  return api("/admin/users");
}
