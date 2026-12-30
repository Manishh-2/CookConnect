import { api } from "./client";

export function getCategories() {
  return api("/categories");
}

export function createCategory(payload) {
  return api("/categories", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateCategory(id, payload) {
  return api(`/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteCategory(id) {
  return api(`/categories/${id}`, { method: "DELETE" });
}
