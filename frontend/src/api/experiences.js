import { api } from "./client";

export function getExperiences({ recipeId = "", search = "", mine = false } = {}) {
  const params = new URLSearchParams();
  if (recipeId) params.set("recipeId", String(recipeId));
  if (search) params.set("search", search);
  if (mine) params.set("mine", "true");
  const query = params.toString() ? `?${params.toString()}` : "";
  return api(`/experiences${query}`);
}

export function createExperience(data) {
  return api("/experiences", { method: "POST", body: data });
}

export function updateExperience(id, data) {
  return api(`/experiences/${id}`, { method: "PUT", body: data });
}

export function likeExperience(id, delta = 1) {
  return api(`/experiences/${id}/like`, {
    method: "POST",
    body: JSON.stringify({ delta }),
  });
}

export function deleteExperience(id) {
  return api(`/experiences/${id}`, { method: "DELETE" });
}
