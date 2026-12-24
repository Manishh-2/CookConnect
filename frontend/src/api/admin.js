import { api } from "./client";

export function getAllUsers() {
  return api("/admin/users");
}

export function createAdminUser(payload) {
  return api("/admin/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function deleteUserById(id) {
  return api(`/admin/users/${id}`, { method: "DELETE" });
}
