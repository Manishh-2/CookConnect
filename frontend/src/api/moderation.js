import { api } from "./client";

export function submitModerationReport(payload) {
  return api("/moderation/reports", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getModerationReports(status = "") {
  const qs = status ? `?status=${encodeURIComponent(status)}` : "";
  return api(`/moderation${qs}`);
}

export function updateModerationReport(id, status) {
  return api(`/moderation/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function deleteModerationReport(id) {
  return api(`/moderation/${id}`, { method: "DELETE" });
}
