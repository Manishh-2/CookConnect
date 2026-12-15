import { api } from "./client";

export function getAllUsers() {
  return api("/admin/users");
}

export function deleteUserById(id) {
  return api(`/admin/users/${id}`, { method: "DELETE" });
}
