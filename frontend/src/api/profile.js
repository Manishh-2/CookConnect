import { api } from "./client";

export function getProfile() {
  return api("/profile");
}

export function updateProfile(payload) {
  return api("/profile", { method: "PUT", body: payload });
}

export function uploadAvatar(formData) {
  return api("/profile/avatar", { method: "PUT", body: formData });
}

export function removeAvatar() {
  return api("/profile/avatar", { method: "DELETE" });
}
