import { useEffect, useState } from "react";
import Alert from "../components/ui/Alert";
import { useDebounce } from "../hooks/useDebounce";
import {
  createCommunityPost,
  deleteCommunityPost,
  deleteCommunityReply,
  getCommunityPosts,
} from "../api/community";
import { uploadUrl } from "../utils/urls";

const PAGE_SIZE = 5;

const CATEGORIES = [
  "Home Cooking",
  "Quick Meals",
  "Ingredient Swaps",
  "Budget & Pantry",
  "Kitchen Gear",
  "Baking & Dough",
  "Kitchen Tips",
];

function getInitials(name = "Chef") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "CC";
}

function formatDate(dateString) {
  if (!dateString) return "Recently";
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateTime(dateString) {
  if (!dateString) return "Recently";
  return new Date(dateString).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function mapDiscussion(row) {
  const author = row.author_name || "CookConnect Chef";
  const handle = `@${author.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`;
  return {
    id: row.id,
    displayId: `CC-${String(row.id).padStart(4, "0")}`,
    author,
    handle,
    initials: getInitials(author),
    postedAt: formatDateTime(row.created_at),
    date: formatDate(row.created_at),
    category: row.topic,
    title: row.title,
    preview: row.body,
    body: row.body,
    media: row.image_url
      ? {
          url: uploadUrl(row.image_url),
          filename: row.image_url.split("/").pop() || "attachment.png",
        }
      : null,
    comments: Array.isArray(row.comments)
      ? row.comments.map((c) => ({
          id: c.id,
          author: c.author_name || "CookConnect Chef",
          time: formatDateTime(c.created_at),
          text: c.text,
        }))
      : [],
  };
}

export default function AdminCommunity() {
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [inspectingId, setInspectingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Admin create announcement/discussion modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Kitchen Tips");
  const [newBody, setNewBody] = useState("");
  const [newImage, setNewImage] = useState(null);
  const [creating, setCreating] = useState(false);

  const debouncedSearch = useDebounce(search, 250);

  useEffect(() => {
    let ignore = false;
    getCommunityPosts({ search: debouncedSearch.trim(), topic: category })
      .then((data) => {
        if (ignore) return;
        setDiscussions(Array.isArray(data) ? data.map(mapDiscussion) : []);
        setError("");
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [debouncedSearch, category]);

  const totalPages = Math.max(1, Math.ceil(discussions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedDiscussions = discussions.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  const inspectingPost =
    discussions.find((post) => post.id === inspectingId) || null;

  async function handleCreateAnnouncement(e) {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;
    setCreating(true);
    setError("");
    setNotice("");

    try {
      let payload;
      if (newImage) {
        payload = new FormData();
        payload.append("title", newTitle.trim());
        payload.append("topic", newCategory);
        payload.append("body", newBody.trim());
        payload.append("image", newImage);
      } else {
        payload = {
          title: newTitle.trim(),
          topic: newCategory,
          body: newBody.trim(),
        };
      }

      const created = mapDiscussion(await createCommunityPost(payload));
      setDiscussions((prev) => [created, ...prev]);
      setCreateOpen(false);
      setNewTitle("");
      setNewBody("");
      setNewImage(null);
      setNotice(`Published community post "${created.title}".`);
    } catch (err) {
      setError(err.message || "Could not create discussion.");
    } finally {
      setCreating(false);
    }
  }

  async function handleDeleteDiscussion(post) {
    setError("");
    setNotice("");
    try {
      await deleteCommunityPost(post.id);
      setDiscussions((prev) => prev.filter((item) => item.id !== post.id));
      setConfirmDeleteId(null);
      if (inspectingId === post.id) setInspectingId(null);
      setNotice(`Deleted discussion "${post.title}"`);
    } catch (err) {
      setError(err.message || "Could not delete discussion.");
    }
  }

  async function handleRemoveComment(postId, commentId) {
    setError("");
    try {
      await deleteCommunityReply(postId, commentId);
      setDiscussions((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                comments: post.comments.filter((c) => c.id !== commentId),
              }
            : post,
        ),
      );
      setNotice("Removed comment from discussion.");
    } catch (err) {
      setError(err.message || "Could not remove comment.");
    }
  }

  return (
    <div className="mx-auto my-6 w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1760px]">
      <div className="flex flex-col gap-6 rounded-2xl bg-white p-5 sm:p-8">
        {/* Header */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl font-bold text-[#1a1c1f] sm:text-4xl">
              Community Management
            </h1>
            <p className="text-sm text-[#464555] sm:text-base">
              Create announcements, inspect threads, and moderate live community
              discussions.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-11 w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-brand-600 px-5 text-sm font-medium text-white transition-colors hover:bg-brand-700"
          >
            <span className="material-icons text-[18px]" aria-hidden="true">
              add
            </span>
            <span>New Community Post</span>
          </button>
        </section>

        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>

        {/* Search & Filter Toolbar */}
        <section className="flex flex-col gap-3 rounded-xl border border-[#c7c4d8] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-[540px]">
            <span
              className="material-icons pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[20px] text-[#777587]"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search discussions by keyword, title, or author..."
              className="h-11 w-full rounded-lg border border-[#c7c4d8] bg-white pr-4 pl-10 text-sm text-[#1a1c1f] outline-none placeholder:text-[#8c8d8f] focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#464555]">
                Category:
              </span>
              <select
                aria-label="Filter discussions by category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                className="h-10 rounded-lg border border-[#c7c4d8] bg-white px-3 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
              >
                <option value="">All Categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="hidden h-6 w-px bg-[#c7c4d8] sm:block" />

            <span className="rounded-lg bg-[#f0efff] px-3 py-1.5 text-xs font-medium text-brand-700 sm:text-sm">
              {discussions.length} active discussions
            </span>
          </div>
        </section>

        {/* Discussions Table */}
        <section className="overflow-hidden rounded-xl border border-[#c7c4d8] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#c7c4d8] bg-[#f3f3f7] text-sm font-normal text-[#464555]">
                  <th className="px-4 py-3.5">Author</th>
                  <th className="px-4 py-3.5">Post Title &amp; Preview</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Comments</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ededf1]">
                {loading && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-sm text-[#464555]"
                    >
                      Loading community discussions...
                    </td>
                  </tr>
                )}
                {!loading && paginatedDiscussions.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-sm text-[#464555]"
                    >
                      No discussions match your search or category filter.
                    </td>
                  </tr>
                )}
                {paginatedDiscussions.map((post) => (
                  <tr
                    key={post.id}
                    className="transition-colors hover:bg-[#f9f9fd]"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-600 font-display text-sm font-semibold text-white">
                          {post.initials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-display text-sm font-semibold text-[#1a1c1f]">
                            {post.author}
                          </p>
                          <p className="truncate text-xs text-[#777587]">
                            {post.handle}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="max-w-[360px] px-4 py-4">
                      <p className="truncate font-display text-sm font-semibold text-[#1a1c1f]">
                        {post.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[#464555]">
                        {post.preview}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-full bg-[#ededf1] px-2.5 py-0.5 text-xs font-medium text-brand-800">
                        {post.category}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-xs text-[#464555]">
                      {post.date}
                    </td>

                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3f3f7] px-2.5 py-1 text-xs font-medium text-[#464555]">
                        <span>{post.comments.length} comments</span>
                        <span
                          className="material-icons text-[14px] text-brand-700"
                          aria-hidden="true"
                        >
                          chat_bubble
                        </span>
                      </span>
                    </td>

                    <td className="px-4 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            setInspectingId(post.id);
                          }}
                          className="cursor-pointer rounded-lg border border-[#c7c4d8] px-3 py-1.5 text-xs font-medium text-brand-700 hover:bg-brand-50"
                        >
                          View
                        </button>

                        {confirmDeleteId === post.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteDiscussion(post)}
                              className="cursor-pointer rounded-lg bg-[#ba1a1a] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-red-800"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="cursor-pointer rounded-lg border border-[#c7c4d8] px-2.5 py-1.5 text-xs font-medium text-[#464555]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(post.id)}
                            className="cursor-pointer rounded-lg border border-[#ffdad6] px-3 py-1.5 text-xs font-medium text-[#ba1a1a] hover:bg-red-50"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-[#c7c4d8] bg-white px-4 py-3 text-xs sm:flex-row">
            <p className="font-medium text-[#464555]">
              Showing{" "}
              <strong className="text-[#1a1c1f]">
                {discussions.length === 0 ? 0 : startIndex + 1}
              </strong>{" "}
              to{" "}
              <strong className="text-[#1a1c1f]">
                {Math.min(startIndex + PAGE_SIZE, discussions.length)}
              </strong>{" "}
              of{" "}
              <strong className="text-[#1a1c1f]">{discussions.length}</strong>{" "}
              discussions
            </p>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="cursor-pointer rounded-lg border border-[#e9e7ef] px-3 py-1.5 text-xs font-medium text-[#464555] hover:bg-[#f3f3f7] disabled:cursor-not-allowed disabled:text-[#b5b5bb]"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                (num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setPage(num)}
                    className={`flex size-8 cursor-pointer items-center justify-center rounded-lg text-xs font-medium transition-colors ${
                      num === safePage
                        ? "bg-brand-600 text-white"
                        : "border border-[#c7c4d8] text-[#1a1c1f] hover:bg-[#f3f3f7]"
                    }`}
                  >
                    {num}
                  </button>
                ),
              )}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="cursor-pointer rounded-lg border border-[#c7c4d8] px-3 py-1.5 text-xs font-medium text-[#1a1c1f] hover:bg-[#f3f3f7] disabled:cursor-not-allowed disabled:text-[#b5b5bb]"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Admin Create Post Modal */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-new-post-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          onClick={() => setCreateOpen(false)}
        >
          <div
            className="w-full max-w-[540px] overflow-hidden rounded-xl border border-[#c7c4d8] bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#ededf1] px-6 py-4">
              <h2
                id="admin-new-post-title"
                className="font-display text-lg font-bold text-[#1a1c1f]"
              >
                Publish Community Announcement
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Close modal"
                className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[#777587] hover:bg-[#f3f3f7]"
              >
                <span className="material-icons text-[20px]">close</span>
              </button>
            </div>

            <form
              onSubmit={handleCreateAnnouncement}
              className="flex flex-col gap-4 p-6"
            >
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-post-title"
                  className="text-sm font-medium text-[#1a1c1f]"
                >
                  Title
                </label>
                <input
                  id="admin-post-title"
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="h-11 rounded-lg border border-[#c7c4d8] px-3.5 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-post-cat"
                  className="text-sm font-medium text-[#1a1c1f]"
                >
                  Category
                </label>
                <select
                  id="admin-post-cat"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="h-11 rounded-lg border border-[#c7c4d8] bg-white px-3.5 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-post-body"
                  className="text-sm font-medium text-[#1a1c1f]"
                >
                  Body
                </label>
                <textarea
                  id="admin-post-body"
                  rows={4}
                  required
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  className="rounded-lg border border-[#c7c4d8] p-3 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-post-image"
                  className="text-sm font-medium text-[#1a1c1f]"
                >
                  Optional Banner Image (JPG, PNG, WebP)
                </label>
                <input
                  id="admin-post-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setNewImage(e.target.files?.[0] || null)}
                  className="text-xs text-[#464555] file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand-600 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-brand-700"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="h-10 cursor-pointer rounded-lg border border-[#c7c4d8] px-4 text-sm font-medium text-[#464555]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="h-10 cursor-pointer rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {creating ? "Publishing..." : "Publish Post"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Post Inspection Modal */}
      {inspectingPost && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="post-inspect-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          onClick={() => setInspectingId(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-[768px] flex-col overflow-hidden rounded-xl border border-[#c7c4d8] bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#c7c4d8] bg-[#f3f3f7] px-6 py-5">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full border border-[#c7c4d8] bg-[#e2e2e6] px-2.5 py-0.5 font-medium text-brand-800">
                    {inspectingPost.category}
                  </span>
                  <span className="font-medium text-[#777587]">
                    Post ID: {inspectingPost.displayId}
                  </span>
                </div>
                <h2
                  id="post-inspect-title"
                  className="font-display text-xl font-bold text-[#1a1c1f]"
                >
                  Post Inspection &ndash; {inspectingPost.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setInspectingId(null)}
                aria-label="Close modal"
                className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#777587] hover:bg-[#e2e2e6] hover:text-[#1a1c1f]"
              >
                <span className="material-icons text-[22px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-6">
              <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#c7c4d8] bg-[#f9f9fd] p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-600 font-display text-base font-bold text-white">
                    {inspectingPost.initials}
                  </span>
                  <div>
                    <p className="font-display text-base font-semibold text-[#1a1c1f]">
                      {inspectingPost.author}
                    </p>
                    <p className="text-xs text-[#464555]">
                      ({inspectingPost.handle})
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-[#464555]">
                      Posted {inspectingPost.postedAt}
                    </p>
                  </div>
                </div>
                <span className="w-fit rounded bg-brand-100 px-2.5 py-1 text-xs font-medium text-[#0f0069]">
                  Active Contributor
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium text-[#1a1c1f]">
                  Original Post
                </p>
                <div className="rounded-lg border border-[#c7c4d8] bg-[#f3f3f7] p-4 text-sm leading-relaxed text-[#1a1c1f]">
                  {inspectingPost.body}
                </div>
              </div>

              {inspectingPost.media && (
                <div className="flex flex-col gap-2">
                  <p className="text-sm font-medium text-[#1a1c1f]">
                    Attached Media (1)
                  </p>
                  <div className="flex w-fit items-center gap-4 rounded-lg border border-[#c7c4d8] bg-[#f9f9fd] p-2.5 pr-5">
                    <img
                      src={inspectingPost.media.url}
                      alt={inspectingPost.media.filename}
                      className="size-24 rounded-lg object-cover"
                    />
                    <div className="flex flex-col gap-1">
                      <p className="font-display text-sm font-semibold text-[#1a1c1f]">
                        {inspectingPost.media.filename}
                      </p>
                      <a
                        href={inspectingPost.media.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-brand-700 hover:underline"
                      >
                        Open Full Resolution
                      </a>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs">
                  <p className="text-sm font-medium text-[#1a1c1f]">
                    Discussion Comments ({inspectingPost.comments.length} shown)
                  </p>
                </div>

                {inspectingPost.comments.length === 0 ? (
                  <p className="rounded-lg border border-[#e2e2e6] p-4 text-center text-xs text-[#777587]">
                    No comments on this discussion.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {inspectingPost.comments.map((comment) => (
                      <div
                        key={comment.id}
                        className="flex flex-col gap-1.5 rounded-lg border border-[#c7c4d8] bg-white p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-display text-sm font-semibold text-[#1a1c1f]">
                              {comment.author}
                            </span>
                            <span className="text-xs text-[#777587]">
                              {comment.time}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveComment(inspectingPost.id, comment.id)
                            }
                            className="cursor-pointer rounded border border-[#ffdad6] px-2.5 py-1 text-xs font-medium text-[#ba1a1a] hover:bg-red-50"
                          >
                            Remove
                          </button>
                        </div>
                        <p className="text-sm leading-relaxed text-[#464555]">
                          {comment.text}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#ededf1] bg-white px-6 py-4">
              <button
                type="button"
                onClick={() => setInspectingId(null)}
                className="cursor-pointer rounded-lg border border-[#c7c4d8] px-4 py-2 text-sm font-medium text-[#1a1c1f] hover:bg-[#f3f3f7]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleDeleteDiscussion(inspectingPost)}
                className="cursor-pointer rounded-lg bg-[#ba1a1a] px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
              >
                Delete Entire Discussion
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
