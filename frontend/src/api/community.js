import { api } from "./client";

export function getCommunityPosts({ search = "", topic = "" } = {}) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (topic) params.set("topic", topic);
  const query = params.toString() ? `?${params.toString()}` : "";
  return api(`/community${query}`);
}

export function createCommunityPost(payload) {
  return api("/community", { method: "POST", body: payload });
}

export function updateCommunityPost(id, payload) {
  return api(`/community/${id}`, { method: "PUT", body: payload });
}

export function deleteCommunityPost(id) {
  return api(`/community/${id}`, { method: "DELETE" });
}

export function addCommunityReply(postId, text) {
  return api(`/community/${postId}/replies`, {
    method: "POST",
    body: { text },
  });
}

export function deleteCommunityReply(postId, replyId) {
  return api(`/community/${postId}/replies/${replyId}`, {
    method: "DELETE",
  });
}
