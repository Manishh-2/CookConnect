import { api } from "./client";

export function getRecipes({ search = "", category = "" } = {}) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (category) params.set("category", category);
  const query = params.toString() ? `?${params.toString()}` : "";
  return api(`/recipes${query}`);
}

export function getRecipeById(id) {
  return api(`/recipes/${id}`);
}

export function createRecipe(data) {
  return api("/recipes", { method: "POST", body: data });
}

export function updateRecipe(id, data) {
  return api(`/recipes/${id}`, { method: "PUT", body: data });
}

export function deleteRecipe(id) {
  return api(`/recipes/${id}`, { method: "DELETE" });
}
