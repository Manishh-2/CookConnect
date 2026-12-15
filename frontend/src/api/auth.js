import { api } from "./client";

export function registerUser(details) {
  return api("/auth/register", { method: "POST", body: details });
}

export function loginUser(credentials) {
  return api("/auth/login", { method: "POST", body: credentials });
}

export function logoutUser() {
  return api("/auth/logout", { method: "POST" });
}

export function getCurrentUser() {
  return api("/auth/me");
}

export function forgotPassword(email) {
  return api("/auth/forgot-password", { method: "POST", body: { email } });
}

export function resetPassword(payload) {
  return api("/auth/reset-password", { method: "POST", body: payload });
}

export function changePassword(payload) {
  return api("/auth/change-password", { method: "PATCH", body: payload });
}
