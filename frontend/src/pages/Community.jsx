import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Alert from "../components/ui/Alert";
import CookingExperiences from "../components/community/CookingExperiences";
import { useAuth } from "../hooks/useAuth";
import { useDebounce } from "../hooks/useDebounce";
import {
  addCommunityReply,
  createCommunityPost,
  deleteCommunityPost,
  deleteCommunityReply,
  getCommunityPosts,
  updateCommunityPost,
} from "../api/community";
import { createChatSocket } from "../api/socket";
import { uploadUrl } from "../utils/urls";

const TOPICS = [
  "Home Cooking",
  "Quick Meals",
  "Ingredient Swaps",
  "Budget & Pantry",
  "Kitchen Gear",
  "Baking & Dough",
  "Kitchen Tips",
];

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

function formatChatTime(dateString) {
  if (!dateString) return "";
  return new Date(dateString).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function normalizeChatMessage(row, currentUserId) {
  const author = row.author_name || "CookConnect Chef";
  const isOwn = Boolean(currentUserId && row.user_id === currentUserId);
  return {
    id: row.id,
    userId: row.user_id ?? null,
    initials: getInitials(author),
    author,
    badge: row.author_role === "admin" ? "Admin" : null,
    time: formatChatTime(row.created_at),
    text: row.text,
    isOwn,
  };
}

function getInitials(name = "Chef") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "CC";
}

function formatRelativeDate(dateString) {
  if (!dateString) return "Recently";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function normalizePost(row) {
  const author = row.author_name || "CookConnect Chef";
  return {
    id: row.id,
    user_id: row.user_id,
    initials: author.charAt(0).toUpperCase(),
    author,
    timeAgo: formatRelativeDate(row.created_at),
    topic: row.topic,
    title: row.title,
    body: row.body,
    image: row.image_url || null,
    comments: Array.isArray(row.comments)
      ? row.comments.map((c) => ({
          id: c.id,
          user_id: c.user_id,
          author: c.author_name || "CookConnect Chef",
          timeAgo: formatRelativeDate(c.created_at),
          text: c.text,
        }))
      : [],
  };
}

export default function Community() {
  const { user, isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(
    initialTab === "experiences" || initialTab === "chat" ? initialTab : "feed",
  );

  function selectTab(nextTab) {
    setActiveTab(nextTab);
    if (nextTab === "feed") {
      setSearchParams({});
    } else {
      setSearchParams({ tab: nextTab });
    }
  }

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [topicFilter, setTopicFilter] = useState("");
  const [sortBy, setSortBy] = useState("latest");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  // Create / Edit Post modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [postTitle, setPostTitle] = useState("");
  const [postTopic, setPostTopic] = useState("Home Cooking");
  const [postBody, setPostBody] = useState("");
  const [postImageFile, setPostImageFile] = useState(null);
  const [postPreview, setPostPreview] = useState("");
  const [submittingPost, setSubmittingPost] = useState(false);

  // Replies & Live Socket.IO Chat
  const [activePostId, setActivePostId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [replyBusy, setReplyBusy] = useState(false);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatStatus, setChatStatus] = useState("connecting");
  const [chatError, setChatError] = useState("");
  const [onlineCount, setOnlineCount] = useState(0);
  const [typingUsers, setTypingUsers] = useState([]);
  const socketRef = useRef(null);
  const typingTimerRef = useRef(null);
  const chatEndRef = useRef(null);

  const debouncedSearch = useDebounce(search, 250);

  useEffect(() => {
    const socket = createChatSocket();
    socketRef.current = socket;

    socket.on("connect", () => {
      setChatStatus("connected");
      setChatError("");
    });

    socket.on("disconnect", () => {
      setChatStatus("disconnected");
    });

    socket.on("connect_error", (err) => {
      setChatStatus("error");
      setChatError(err.message || "Could not connect to live chat.");
    });

    socket.on("chat:history", (rows) => {
      if (!Array.isArray(rows)) return;
      setMessages(rows.map((row) => normalizeChatMessage(row, user?.id)));
    });

    socket.on("chat:message", (row) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === row.id)) return prev;
        return [...prev, normalizeChatMessage(row, user?.id)];
      });
    });

    socket.on("chat:deleted", ({ id }) => {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    });

    socket.on("chat:onlineCount", (count) => {
      setOnlineCount(Number(count) || 0);
    });

    socket.on("chat:typing", ({ userId, name, typing }) => {
      if (userId === user?.id) return;
      setTypingUsers((prev) => {
        const without = prev.filter((u) => u.userId !== userId);
        return typing ? [...without, { userId, name }] : without;
      });
    });

    socket.connect();

    return () => {
      clearTimeout(typingTimerRef.current);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user?.id]);

  useEffect(() => {
    if (activeTab === "chat") {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, activeTab]);

  useEffect(() => {
    return () => {
      if (postPreview) URL.revokeObjectURL(postPreview);
    };
  }, [postPreview]);

  useEffect(() => {
    let ignore = false;
    getCommunityPosts({
      search: debouncedSearch.trim(),
      topic: topicFilter,
    })
      .then((data) => {
        if (ignore) return;
        const rows = Array.isArray(data) ? data.map(normalizePost) : [];
        setPosts(rows);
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
  }, [debouncedSearch, topicFilter]);

  const sortedPosts = useMemo(() => {
    if (sortBy === "discussed") {
      return [...posts].sort((a, b) => b.comments.length - a.comments.length);
    }
    return posts;
  }, [posts, sortBy]);

  const activePost = posts.find((p) => p.id === activePostId) || null;

  function openCreateModal() {
    setEditingPost(null);
    setPostTitle("");
    setPostTopic("Home Cooking");
    setPostBody("");
    setPostImageFile(null);
    if (postPreview) URL.revokeObjectURL(postPreview);
    setPostPreview("");
    setError("");
    setModalOpen(true);
  }

  function openEditModal(post) {
    setEditingPost(post);
    setPostTitle(post.title);
    setPostTopic(post.topic);
    setPostBody(post.body);
    setPostImageFile(null);
    if (postPreview) URL.revokeObjectURL(postPreview);
    setPostPreview("");
    setError("");
    setModalOpen(true);
  }

  function handleImagePick(e) {
    const chosen = e.target.files?.[0];
    if (!chosen) {
      setPostImageFile(null);
      if (postPreview) URL.revokeObjectURL(postPreview);
      setPostPreview("");
      return;
    }
    if (!ALLOWED_IMAGE_TYPES.includes(chosen.type)) {
      setError("Discussion photo must be a JPG, PNG, or WebP image.");
      e.target.value = "";
      return;
    }
    if (chosen.size > MAX_IMAGE_SIZE) {
      setError("Discussion photo must be smaller than 5 MB.");
      e.target.value = "";
      return;
    }
    setError("");
    if (postPreview) URL.revokeObjectURL(postPreview);
    setPostImageFile(chosen);
    setPostPreview(URL.createObjectURL(chosen));
  }

  async function handleSavePost(e) {
    e.preventDefault();
    if (!postTitle.trim() || !postBody.trim()) return;

    setSubmittingPost(true);
    setError("");
    setNotice("");

    try {
      let payload;
      if (postImageFile) {
        payload = new FormData();
        payload.append("title", postTitle.trim());
        payload.append("topic", postTopic);
        payload.append("body", postBody.trim());
        payload.append("image", postImageFile);
      } else {
        payload = {
          title: postTitle.trim(),
          topic: postTopic,
          body: postBody.trim(),
        };
      }

      if (editingPost) {
        const updated = normalizePost(
          await updateCommunityPost(editingPost.id, payload),
        );
        setPosts((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );
        setNotice(`Updated discussion "${updated.title}".`);
      } else {
        const created = normalizePost(await createCommunityPost(payload));
        setPosts((prev) => [created, ...prev]);
        setActiveTab("feed");
        setNotice("Discussion posted to the CookConnect community!");
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message || "Could not save discussion.");
    } finally {
      setSubmittingPost(false);
    }
  }

  async function handleDeletePost(post) {
    setError("");
    setNotice("");
    try {
      await deleteCommunityPost(post.id);
      setPosts((prev) => prev.filter((item) => item.id !== post.id));
      if (activePostId === post.id) setActivePostId(null);
      setNotice(`Deleted discussion "${post.title}".`);
    } catch (err) {
      setError(err.message || "Could not delete discussion.");
    }
  }

  async function handleAddReply(e) {
    e.preventDefault();
    if (!activePost || !replyText.trim()) return;
    setReplyBusy(true);
    setError("");
    try {
      const created = await addCommunityReply(activePost.id, replyText.trim());
      const formatted = {
        id: created.id,
        user_id: created.user_id,
        author: created.author_name || user?.full_name || "CookConnect Chef",
        timeAgo: formatRelativeDate(created.created_at),
        text: created.text,
      };
      setPosts((prev) =>
        prev.map((post) =>
          post.id === activePost.id
            ? { ...post, comments: [...post.comments, formatted] }
            : post,
        ),
      );
      setReplyText("");
    } catch (err) {
      setError(err.message || "Could not post reply.");
    } finally {
      setReplyBusy(false);
    }
  }

  async function handleDeleteReply(postId, replyId) {
    setError("");
    try {
      await deleteCommunityReply(postId, replyId);
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                comments: post.comments.filter((c) => c.id !== replyId),
              }
            : post,
        ),
      );
    } catch (err) {
      setError(err.message || "Could not delete reply.");
    }
  }

  function handleChatInputChange(e) {
    const val = e.target.value;
    setChatInput(val);
    const socket = socketRef.current;
    if (!socket?.connected) return;
    socket.emit("chat:typing", { typing: Boolean(val.trim()) });
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socket.emit("chat:typing", { typing: false });
    }, 1500);
  }

  function handleSendChat(e) {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    const socket = socketRef.current;
    if (!socket?.connected) {
      setChatError("Not connected to live chat. Please wait a moment.");
      return;
    }
    setChatError("");
    socket.emit("chat:typing", { typing: false });
    socket.emit("chat:send", { text }, (res) => {
      if (res && !res.ok) {
        setChatError(res.error || "Could not send message.");
        return;
      }
      setChatInput("");
    });
  }

  function handleDeleteChatMessage(id) {
    const socket = socketRef.current;
    if (!socket?.connected) return;
    socket.emit("chat:delete", { id }, (res) => {
      if (res && !res.ok) {
        setChatError(res.error || "Could not delete message.");
      }
    });
  }

  return (
    <div className="mx-auto my-6 w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1760px]">
      <div className="flex flex-col gap-6 rounded-2xl bg-white p-5 sm:p-8">
        {/* Page Header */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-3xl font-bold text-[#1a1c1f] sm:text-4xl">
              Community
            </h1>
            <p className="max-w-2xl text-sm text-[#464555] sm:text-base">
              Casual cooking discussions, kitchen hacks, everyday cooking tips,
              and real-time chat with fellow home cooks.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-11 w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-brand-600 px-5 text-sm font-medium text-white transition-colors hover:bg-brand-700"
          >
            <span className="material-icons text-[18px]" aria-hidden="true">
              add
            </span>
            <span>Create Post</span>
          </button>
        </section>

        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>

        {/* Sub-Tabs */}
        <div className="flex items-center gap-6 overflow-x-auto border-b border-[#e2e2e6]">
          <button
            type="button"
            onClick={() => selectTab("feed")}
            className={`relative flex shrink-0 cursor-pointer items-center gap-2 pb-3 text-sm font-medium transition-colors ${
              activeTab === "feed"
                ? "text-brand-600"
                : "text-[#464555] hover:text-brand-600"
            }`}
          >
            <span className="material-icons text-[18px]" aria-hidden="true">
              dynamic_feed
            </span>
            <span>Community Feed</span>
            <span className="rounded-full bg-[#f0efff] px-2 py-0.5 text-xs font-semibold text-brand-700">
              {posts.length}
            </span>
            {activeTab === "feed" && (
              <span className="absolute right-0 -bottom-px left-0 h-[2px] rounded-full bg-brand-600" />
            )}
          </button>

          <button
            type="button"
            onClick={() => selectTab("experiences")}
            className={`relative flex shrink-0 cursor-pointer items-center gap-2 pb-3 text-sm font-medium transition-colors ${
              activeTab === "experiences"
                ? "text-brand-600"
                : "text-[#464555] hover:text-brand-600"
            }`}
          >
            <span className="material-icons text-[18px]" aria-hidden="true">
              photo_camera
            </span>
            <span>Cooking Experiences</span>
            {activeTab === "experiences" && (
              <span className="absolute right-0 -bottom-px left-0 h-[2px] rounded-full bg-brand-600" />
            )}
          </button>

          <button
            type="button"
            onClick={() => selectTab("chat")}
            className={`relative flex shrink-0 cursor-pointer items-center gap-2 pb-3 text-sm font-medium transition-colors ${
              activeTab === "chat"
                ? "text-brand-600"
                : "text-[#464555] hover:text-brand-600"
            }`}
          >
            <span className="material-icons text-[18px]" aria-hidden="true">
              chat
            </span>
            <span>Community Chat</span>
            {activeTab === "chat" && (
              <span className="absolute right-0 -bottom-px left-0 h-[2px] rounded-full bg-brand-600" />
            )}
          </button>
        </div>

        {/* TAB 2: Cooking Experiences */}
        {activeTab === "experiences" && <CookingExperiences />}

        {/* TAB 1: Community Feed */}
        {activeTab === "feed" && (
          <div className="flex flex-col gap-6">
            {/* Search & Filters */}
            <section className="flex flex-col gap-3 rounded-xl border border-[#c7c4d8] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative flex-1 lg:max-w-[520px]">
                <span
                  className="material-icons pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[18px] text-[#777587]"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search discussions, ingredients, or tips..."
                  className="h-11 w-full rounded-lg border border-[#c7c4d8] bg-white pr-4 pl-10 text-base text-[#1a1c1f] outline-none placeholder:text-[#8c8d8f] focus:border-brand-600 focus:ring-2 focus:ring-brand-100 sm:text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  aria-label="Filter by topic"
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value)}
                  className="h-11 rounded-lg border border-[#c7c4d8] bg-white px-3.5 text-sm font-medium text-[#1a1c1f] outline-none focus:border-brand-600"
                >
                  <option value="">All Topics</option>
                  {TOPICS.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Sort discussions"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-11 rounded-lg border border-[#c7c4d8] bg-white px-3.5 text-sm font-medium text-[#1a1c1f] outline-none focus:border-brand-600"
                >
                  <option value="latest">Latest First</option>
                  <option value="discussed">Most Discussed</option>
                </select>
              </div>
            </section>

            {/* 2-Column Discussion Grid */}
            {loading ? (
              <p className="text-sm text-[#464555]">Loading discussions...</p>
            ) : sortedPosts.length === 0 ? (
              <div className="rounded-xl border border-[#c7c4d8] bg-[#f9f9fd] p-8 text-center text-sm text-[#464555]">
                No discussions match your search or topic filter.
              </div>
            ) : (
              <section className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {sortedPosts.map((post) => {
                  const canManage =
                    isAdmin || (Boolean(user?.id) && post.user_id === user.id);
                  return (
                    <article
                      key={post.id}
                      className="flex flex-col justify-between gap-4 rounded-xl border border-[#c7c4d8] bg-white p-6 transition-shadow hover:shadow-sm"
                    >
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#e2dfff] text-sm font-semibold text-[#4a3fe5]">
                              {post.initials}
                            </span>
                            <div>
                              <p className="font-display text-sm font-semibold text-[#1a1c1f]">
                                {post.author}
                              </p>
                              <p className="text-xs text-[#777587]">
                                {post.timeAgo}
                              </p>
                            </div>
                          </div>

                          <span className="rounded-full bg-[#f0efff] px-2.5 py-0.5 text-xs font-medium text-brand-700">
                            {post.topic}
                          </span>
                        </div>

                        <h2 className="font-display text-lg font-bold leading-snug text-[#1a1c1f]">
                          {post.title}
                        </h2>

                        <p className="text-sm leading-relaxed text-[#464555]">
                          {post.body}
                        </p>

                        {post.image && (
                          <div className="h-44 w-full overflow-hidden rounded-xl bg-[#ededf1]">
                            <img
                              src={uploadUrl(post.image)}
                              alt={post.title}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover"
                            />
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#ededf1] pt-3.5 text-xs">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#464555]">
                            <span
                              className="material-icons text-[16px] text-[#777587]"
                              aria-hidden="true"
                            >
                              chat_bubble_outline
                            </span>
                            {post.comments.length}{" "}
                            {post.comments.length === 1
                              ? "comment"
                              : "comments"}
                          </span>

                          {canManage && (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditModal(post)}
                                className="cursor-pointer font-medium text-[#464555] hover:text-brand-600"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeletePost(post)}
                                className="cursor-pointer font-medium text-[#ba1a1a] hover:underline"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => setActivePostId(post.id)}
                          className="inline-flex cursor-pointer items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-600"
                        >
                          <span>Join Discussion</span>
                          <span aria-hidden="true">&rarr;</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </section>
            )}
          </div>
        )}

        {/* TAB 2: Community Live Chat */}
        {activeTab === "chat" && (
          <section className="overflow-hidden rounded-2xl border border-[#c7c4d8] bg-white">
            <div className="flex items-center justify-between gap-3 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                  <span className="material-icons text-[20px]" aria-hidden="true">
                    forum
                  </span>
                </span>
                <h2 className="font-display text-base font-bold text-[#1a1c1f]">
                  Community Live
                </h2>
              </div>

              <span className="inline-flex items-center gap-2 rounded-full border border-[#c7c4d8] bg-[#f9f9fd] px-3 py-1 text-xs font-medium text-[#464555]">
                <span
                  className={`size-2 rounded-full ${
                    chatStatus === "connected"
                      ? "bg-[#10b981]"
                      : chatStatus === "error"
                        ? "bg-[#ba1a1a]"
                        : "bg-amber-500"
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {chatStatus === "connected"
                    ? `Live • ${onlineCount} online`
                    : chatStatus === "error"
                      ? "Reconnecting..."
                      : "Connecting..."}
                </span>
              </span>
            </div>

            {chatError && (
              <div className="px-5 pt-2">
                <Alert>{chatError}</Alert>
              </div>
            )}

            <div className="flex items-center gap-2 border-y border-[#e2e2e6] bg-[#f3f3f7] px-5 py-3 text-xs text-[#464555]">
              <span
                className="material-icons text-[16px] text-brand-700"
                aria-hidden="true"
              >
                campaign
              </span>
              <p>
                <strong className="text-[#1a1c1f]">Note:</strong> Real-time
                messages are saved and visible to members of the CookConnect
                community. Keep discussions friendly and focused on cooking!
              </p>
            </div>

            <div className="flex max-h-[520px] min-h-[280px] flex-col gap-5 overflow-y-auto p-5 sm:p-6">
              {messages.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
                  <span
                    className="material-icons text-[32px] text-[#777587]"
                    aria-hidden="true"
                  >
                    chat_bubble_outline
                  </span>
                  <p className="mt-2 font-display text-sm font-semibold text-[#1a1c1f]">
                    No messages yet
                  </p>
                  <p className="mt-1 text-xs text-[#777587]">
                    Say hello or ask a quick cooking question to start the live
                    chat!
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  const canDelete = isAdmin || msg.isOwn;
                  return msg.isOwn ? (
                    <div
                      key={msg.id}
                      className="flex items-start justify-end gap-3"
                    >
                      <div className="flex max-w-xl flex-col items-end gap-1.5">
                        <div className="flex items-center gap-2 text-xs">
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDeleteChatMessage(msg.id)}
                              className="cursor-pointer text-[11px] font-medium text-[#ba1a1a] hover:underline"
                            >
                              Delete
                            </button>
                          )}
                          <span className="text-[#777587]">{msg.time}</span>
                          <span className="rounded bg-brand-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                            You
                          </span>
                          <span className="font-display font-semibold text-[#1a1c1f]">
                            {msg.author}
                          </span>
                        </div>
                        <div className="rounded-xl bg-brand-600 px-4 py-3 text-sm leading-relaxed text-white">
                          {msg.text}
                        </div>
                      </div>
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                        {msg.initials}
                      </span>
                    </div>
                  ) : (
                    <div key={msg.id} className="flex items-start gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#e8e8ec] text-xs font-bold text-[#464555]">
                        {msg.initials}
                      </span>
                      <div className="flex max-w-xl flex-col gap-1.5">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-display font-semibold text-[#1a1c1f]">
                            {msg.author}
                          </span>
                          {msg.badge && (
                            <span className="rounded bg-brand-100 px-1.5 py-0.5 text-[10px] font-semibold text-brand-700">
                              {msg.badge}
                            </span>
                          )}
                          <span className="text-[#777587]">{msg.time}</span>
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDeleteChatMessage(msg.id)}
                              className="cursor-pointer text-[11px] font-medium text-[#ba1a1a] hover:underline"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                        <div className="rounded-xl border border-[#e2e2e6] bg-white px-4 py-3 text-sm leading-relaxed text-[#1a1c1f]">
                          {msg.text}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatEndRef} />
            </div>

            {typingUsers.length > 0 && (
              <p className="px-5 pb-2 text-xs font-medium text-[#777587]">
                {typingUsers.map((u) => u.name).join(", ")}{" "}
                {typingUsers.length === 1 ? "is" : "are"} typing...
              </p>
            )}

            <form
              onSubmit={handleSendChat}
              className="border-t border-[#e2e2e6] bg-white p-4"
            >
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={chatInput}
                  onChange={handleChatInputChange}
                  maxLength={500}
                  placeholder="Type a message to the community... (Press Enter to send)"
                  className="h-11 min-w-0 flex-1 rounded-lg border border-[#c7c4d8] bg-white px-4 text-base text-[#1a1c1f] outline-none placeholder:text-[#8c8d8f] focus:border-brand-600 focus:ring-2 focus:ring-brand-100 sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={chatStatus !== "connected" || !chatInput.trim()}
                  className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>Send</span>
                  <span
                    className="material-icons text-[16px]"
                    aria-hidden="true"
                  >
                    send
                  </span>
                </button>
              </div>
            </form>
          </section>
        )}
      </div>

      {/* Create / Edit Discussion Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-post-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-[540px] overflow-hidden rounded-xl border border-[#c7c4d8] bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#ededf1] px-6 py-4">
              <h2
                id="create-post-title"
                className="font-display text-lg font-bold text-[#1a1c1f]"
              >
                {editingPost ? "Edit Discussion" : "Start a New Discussion"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[#777587] hover:bg-[#f3f3f7]"
              >
                <span className="material-icons text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <form
              onSubmit={handleSavePost}
              className="flex flex-col gap-4 p-6"
            >
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="new-post-title"
                  className="text-sm font-medium text-[#1a1c1f]"
                >
                  Title
                </label>
                <input
                  id="new-post-title"
                  type="text"
                  required
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="e.g., Best one-pan dinner for busy nights?"
                  className="h-11 rounded-lg border border-[#c7c4d8] px-3.5 text-base text-[#1a1c1f] outline-none focus:border-brand-600 sm:text-sm"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="new-post-topic"
                  className="text-sm font-medium text-[#1a1c1f]"
                >
                  Topic
                </label>
                <select
                  id="new-post-topic"
                  value={postTopic}
                  onChange={(e) => setPostTopic(e.target.value)}
                  className="h-11 rounded-lg border border-[#c7c4d8] bg-white px-3.5 text-sm text-[#1a1c1f] outline-none focus:border-brand-600"
                >
                  {TOPICS.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="new-post-body"
                  className="text-sm font-medium text-[#1a1c1f]"
                >
                  Details
                </label>
                <textarea
                  id="new-post-body"
                  rows={4}
                  required
                  value={postBody}
                  onChange={(e) => setPostBody(e.target.value)}
                  placeholder="Share your question, tip, or cooking hack..."
                  className="rounded-lg border border-[#c7c4d8] p-3 text-base text-[#1a1c1f] outline-none focus:border-brand-600 sm:text-sm"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="new-post-image"
                  className="text-sm font-medium text-[#1a1c1f]"
                >
                  Attach Photo (optional — JPG, PNG, WebP up to 5 MB)
                </label>
                <input
                  id="new-post-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImagePick}
                  className="text-xs text-[#464555] file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand-600 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-brand-700"
                />
                {postPreview && (
                  <img
                    src={postPreview}
                    alt="Attachment preview"
                    className="mt-1 h-28 w-full rounded-lg object-cover"
                  />
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 cursor-pointer rounded-lg border border-[#c7c4d8] px-4 text-sm font-medium text-[#464555] hover:bg-[#f3f3f7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingPost}
                  className="h-10 cursor-pointer rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {submittingPost
                    ? "Saving..."
                    : editingPost
                      ? "Save Changes"
                      : "Post Discussion"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Discussion Details & Replies Modal */}
      {activePost && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="discussion-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          onClick={() => setActivePostId(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-[680px] flex-col overflow-hidden rounded-xl border border-[#c7c4d8] bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#ededf1] bg-[#f9f9fd] px-6 py-4">
              <div>
                <span className="rounded-full bg-[#f0efff] px-2.5 py-0.5 text-xs font-medium text-brand-700">
                  {activePost.topic}
                </span>
                <h2
                  id="discussion-detail-title"
                  className="mt-1.5 font-display text-lg font-bold text-[#1a1c1f]"
                >
                  {activePost.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActivePostId(null)}
                aria-label="Close discussion"
                className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#777587] hover:bg-[#e8e8ec]"
              >
                <span className="material-icons text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-6">
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#e2dfff] text-sm font-semibold text-[#4a3fe5]">
                  {activePost.initials}
                </span>
                <div>
                  <p className="font-display text-sm font-semibold text-[#1a1c1f]">
                    {activePost.author}
                  </p>
                  <p className="text-xs text-[#777587]">{activePost.timeAgo}</p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#1a1c1f]">
                {activePost.body}
              </p>

              {activePost.image && (
                <img
                  src={uploadUrl(activePost.image)}
                  alt={activePost.title}
                  className="max-h-60 w-full rounded-xl object-cover"
                />
              )}

              <div className="flex flex-col gap-3 border-t border-[#ededf1] pt-4">
                <h3 className="font-display text-sm font-bold text-[#1a1c1f]">
                  Replies ({activePost.comments.length})
                </h3>

                {activePost.comments.length === 0 ? (
                  <p className="text-xs text-[#777587]">
                    No replies yet. Be the first to share your tip!
                  </p>
                ) : (
                  activePost.comments.map((comment) => {
                    const canDeleteReply =
                      isAdmin ||
                      (Boolean(user?.id) &&
                        (comment.user_id === user.id ||
                          activePost.user_id === user.id));
                    return (
                      <div
                        key={comment.id}
                        className="rounded-lg border border-[#e2e2e6] bg-[#f9f9fd] p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#1a1c1f]">
                            {comment.author}
                          </span>
                          <div className="flex items-center gap-3">
                            <span className="text-[#777587]">
                              {comment.timeAgo}
                            </span>
                            {canDeleteReply && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteReply(activePost.id, comment.id)
                                }
                                className="cursor-pointer font-medium text-[#ba1a1a] hover:underline"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="mt-1 text-sm text-[#464555]">
                          {comment.text}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <form
              onSubmit={handleAddReply}
              className="flex items-center gap-2.5 border-t border-[#ededf1] bg-white px-6 py-4"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a helpful reply..."
                className="h-10 min-w-0 flex-1 rounded-lg border border-[#c7c4d8] px-3.5 text-base text-[#1a1c1f] outline-none focus:border-brand-600 sm:text-sm"
              />
              <button
                type="submit"
                disabled={replyBusy}
                className="h-10 shrink-0 cursor-pointer rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {replyBusy ? "Posting..." : "Reply"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
