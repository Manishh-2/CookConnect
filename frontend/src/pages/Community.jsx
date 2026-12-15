import { useMemo, useState } from "react";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { useDebounce } from "../hooks/useDebounce";

const TOPICS = [
  "Dorm Cooking",
  "Quick Meals",
  "Ingredient Swaps",
  "Budget & Pantry",
  "Kitchen Gear",
  "Baking & Dough",
];

const INITIAL_POSTS = [
  {
    id: 1,
    initials: "E",
    avatarBg: "bg-[#e2dfff]",
    avatarText: "text-[#4a3fe5]",
    author: "Elena Rostova",
    timeAgo: "2 hours ago",
    topic: "Baking & Dough",
    title: "Tips for getting larger air pockets in sourdough without a Dutch oven?",
    body: "I'm baking in a campus shared kitchen that only has standard baking sheets and an old electric coil oven. Has anyone had success steaming the oven with cast iron skillets full of ice?",
    image: "/images/hero-cooking.png",
    comments: [
      {
        id: 11,
        author: "Marco Silva",
        timeAgo: "1 hour ago",
        text: "Preheating a metal tray on the bottom rack and pouring 1 cup of boiling water right when you load the loaf creates awesome oven spring!",
      },
      {
        id: 12,
        author: "Sarah Jenkins",
        timeAgo: "45 mins ago",
        text: "You can also invert a stainless steel mixing bowl over the loaf for the first 20 minutes to trap steam.",
      },
    ],
  },
  {
    id: 2,
    initials: "M",
    avatarBg: "bg-[#e2dfff]",
    avatarText: "text-[#4f49cb]",
    author: "Marcus Vance",
    timeAgo: "3 hours ago",
    topic: "Quick Meals",
    title: "What are your go-to 15-minute weeknight dinners during exam weeks?",
    body: "Midterms are kicking my butt and I am officially tired of instant cup ramen. What are your fastest high-protein meals made with pantry staples? Bonus points if cleanup requires only one pan or pot.",
    image: "/images/recipe-pasta.png",
    comments: [
      {
        id: 21,
        author: "Priya Patel",
        timeAgo: "2 hours ago",
        text: "Garlic butter egg noodles with frozen peas and a fried egg on top—literally 12 minutes and one skillet.",
      },
    ],
  },
  {
    id: 3,
    initials: "A",
    avatarBg: "bg-[#ffdbc9]",
    avatarText: "text-[#974400]",
    author: "Ananya Roy",
    timeAgo: "5 hours ago",
    topic: "Ingredient Swaps",
    title: "Dorm substitute for Mirin and Rice Vinegar in quick Teriyaki glazes?",
    body: "I ran out of mirin for a salmon bowl recipe. Can I substitute 1 tsp brown sugar mixed with apple cider vinegar, or will the acidity overpower the soy sauce? Let me know what ratios work for you!",
    image: null,
    comments: [
      {
        id: 31,
        author: "David Kim",
        timeAgo: "4 hours ago",
        text: "1 tbsp apple cider vinegar + 1.5 tsp honey or brown sugar works great—just simmer 1 extra minute to mellow the tang.",
      },
    ],
  },
  {
    id: 4,
    initials: "D",
    avatarBg: "bg-[#e2dfff]",
    avatarText: "text-[#4a3fe5]",
    author: "David Kim",
    timeAgo: "Yesterday",
    topic: "Dorm Cooking",
    title: "The standard mini-rice cooker is legitimately the best appliance for college",
    body: "I've cooked pancake batter, poached eggs over quinoa, and even made single-portion chicken noodle soup all inside a $20 basic rice cooker with auto shut-off. Sharing my 3 favorite single-pot guides!",
    image: "/images/dorm-spice-setup.png",
    comments: [
      {
        id: 41,
        author: "Alex Rivera",
        timeAgo: "18 hours ago",
        text: "Steaming dumplings in the top basket while jasmine rice cooks underneath is peak dorm engineering.",
      },
    ],
  },
];

const INITIAL_CHAT = [
  {
    id: 1,
    initials: "SJ",
    author: "Sarah Jenkins",
    badge: null,
    time: "12:41 PM",
    text: "Anyone know if I can substitute oat milk for dairy milk in pancake batter?",
    isOwn: false,
  },
  {
    id: 2,
    initials: "CL",
    author: "Leo Martin",
    badge: "Chef Leo",
    time: "12:43 PM",
    text: "Yes! It works great, 1:1 ratio. Might make them slightly sweeter and golden.",
    isOwn: false,
  },
  {
    id: 3,
    initials: "AR",
    author: "Alex Rivera",
    badge: null,
    time: "12:45 PM",
    text: "Just made the air fryer French toast from the recipes page, turned out super crispy!",
    isOwn: false,
  },
  {
    id: 4,
    initials: "MM",
    author: "Manish Maharjan",
    badge: "You",
    time: "12:48 PM",
    text: "Awesome to hear! Pro tip: let the brioche sit in the custard for at least 45 seconds per side.",
    isOwn: true,
  },
  {
    id: 5,
    initials: "PP",
    author: "Priya Patel",
    badge: null,
    time: "12:50 PM",
    text: "Quick dorm question: do induction burners work with regular ceramic non-stick pans?",
    isOwn: false,
  },
  {
    id: 6,
    initials: "DK",
    author: "David Kim",
    badge: null,
    time: "12:52 PM",
    text: "Only if they have a magnetic stainless steel base plate! Test it with a fridge magnet first.",
    isOwn: false,
  },
];

function getInitials(name = "Chef") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "CC";
}

export default function Community() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("feed");

  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [search, setSearch] = useState("");
  const [topicFilter, setTopicFilter] = useState("");
  const [sortBy, setSortBy] = useState("latest");
  const [notice, setNotice] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostTopic, setNewPostTopic] = useState("Dorm Cooking");
  const [newPostBody, setNewPostBody] = useState("");

  const [activePostId, setActivePostId] = useState(null);
  const [replyText, setReplyText] = useState("");

  const [messages, setMessages] = useState(INITIAL_CHAT);
  const [chatInput, setChatInput] = useState("");

  const debouncedSearch = useDebounce(search, 250);

  const filteredPosts = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const list = posts.filter((post) => {
      if (topicFilter && post.topic !== topicFilter) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.body.toLowerCase().includes(q) ||
        post.author.toLowerCase().includes(q) ||
        post.topic.toLowerCase().includes(q)
      );
    });

    if (sortBy === "discussed") {
      return [...list].sort((a, b) => b.comments.length - a.comments.length);
    }
    return list;
  }, [posts, debouncedSearch, topicFilter, sortBy]);

  const activePost = posts.find((p) => p.id === activePostId) || null;

  function handleCreatePost(e) {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostBody.trim()) return;
    const author = user?.full_name || "Student Cook";
    const created = {
      id: Date.now(),
      initials: author.charAt(0).toUpperCase(),
      avatarBg: "bg-[#e2dfff]",
      avatarText: "text-[#4a3fe5]",
      author,
      timeAgo: "Just now",
      topic: newPostTopic,
      title: newPostTitle.trim(),
      body: newPostBody.trim(),
      image: null,
      comments: [],
    };
    setPosts((prev) => [created, ...prev]);
    setNewPostTitle("");
    setNewPostBody("");
    setCreateOpen(false);
    setActiveTab("feed");
    setNotice("Discussion posted to the CookConnect community!");
  }

  function handleAddReply(e) {
    e.preventDefault();
    if (!activePost || !replyText.trim()) return;
    const author = user?.full_name || "Student Cook";
    setPosts((prev) =>
      prev.map((post) =>
        post.id === activePost.id
          ? {
              ...post,
              comments: [
                ...post.comments,
                {
                  id: Date.now(),
                  author,
                  timeAgo: "Just now",
                  text: replyText.trim(),
                },
              ],
            }
          : post,
      ),
    );
    setReplyText("");
  }

  function handleSendChat(e) {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const author = user?.full_name || "Student Cook";
    const now = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        initials: getInitials(author),
        author,
        badge: "You",
        time: now,
        text: chatInput.trim(),
        isOwn: true,
      },
    ]);
    setChatInput("");
  }

  return (
    <div className="mx-auto my-6 w-full max-w-[1280px] px-4 sm:px-6 lg:px-0">
      <div className="flex flex-col gap-6 rounded-2xl bg-white p-5 sm:p-8">
        {/* Page Header */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-3xl font-bold text-[#1a1c1f] sm:text-4xl">
              Community
            </h1>
            <p className="max-w-2xl text-sm text-[#464555] sm:text-base">
              Casual cooking discussions, kitchen hacks, dorm cooking tips, and
              real-time chat with fellow student cooks.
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
            <span>Create Post</span>
          </button>
        </section>

        <Alert type="success">{notice}</Alert>

        {/* Community Feed / Live Chat Tabs */}
        <div className="flex items-center gap-6 border-b border-[#e2e2e6]">
          <button
            type="button"
            onClick={() => setActiveTab("feed")}
            className={`flex cursor-pointer items-center gap-2 border-b-2 pb-3 text-sm transition-colors ${
              activeTab === "feed"
                ? "border-brand-600 font-semibold text-brand-600"
                : "border-transparent font-medium text-[#464555] hover:text-[#1a1c1f]"
            }`}
          >
            <span className="material-icons text-[18px]" aria-hidden="true">
              forum
            </span>
            <span>Community Feed</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("chat")}
            className={`flex cursor-pointer items-center gap-2 border-b-2 pb-3 text-sm transition-colors ${
              activeTab === "chat"
                ? "border-brand-600 font-semibold text-brand-600"
                : "border-transparent font-medium text-[#464555] hover:text-[#1a1c1f]"
            }`}
          >
            <span className="material-icons text-[18px]" aria-hidden="true">
              chat
            </span>
            <span>Live Chat</span>
            <span
              className="size-2 rounded-full bg-[#10b981]"
              aria-hidden="true"
            />
            {activeTab === "chat" && (
              <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                Active
              </span>
            )}
          </button>
        </div>

        {/* TAB 1: Community Feed */}
        {activeTab === "feed" && (
          <div className="flex flex-col gap-6">
            {/* Search, Topics & Sort */}
            <section className="flex flex-col gap-3 rounded-xl border border-[#c7c4d8] bg-white p-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="relative flex-1 xl:max-w-[300px]">
                <span
                  className="material-icons pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[18px] text-[#777587]"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search discussions, tips, or questions..."
                  className="h-10 w-full rounded-lg border border-[#c7c4d8] bg-[#f9f9fd] pr-3 pl-9 text-base text-[#1a1c1f] outline-none placeholder:text-[#8c8d8f] focus:border-brand-600 focus:bg-white sm:text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTopicFilter("")}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    topicFilter === ""
                      ? "bg-brand-600 text-white"
                      : "bg-[#f3f3f7] text-[#464555] hover:bg-brand-50 hover:text-brand-600"
                  }`}
                >
                  All Topics
                </button>
                {TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setTopicFilter(topic)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      topicFilter === topic
                        ? "bg-brand-600 text-white"
                        : "bg-[#f3f3f7] text-[#464555] hover:bg-brand-50 hover:text-brand-600"
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-[#777587]">
                  Sort by:
                </span>
                <select
                  aria-label="Sort discussions"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-9 rounded-lg border border-[#c7c4d8] bg-white px-2.5 text-xs font-medium text-[#1a1c1f] outline-none focus:border-brand-600"
                >
                  <option value="latest">Latest</option>
                  <option value="discussed">Most Discussed</option>
                </select>
              </div>
            </section>

            {/* 2-Column Discussion Grid */}
            {filteredPosts.length === 0 ? (
              <div className="rounded-xl border border-[#c7c4d8] bg-[#f9f9fd] p-8 text-center text-sm text-[#464555]">
                No discussions match your search or topic filter.
              </div>
            ) : (
              <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {filteredPosts.map((post) => (
                  <article
                    key={post.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-[#c7c4d8] bg-white p-6 transition-shadow hover:shadow-sm"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${post.avatarBg} ${post.avatarText}`}
                          >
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
                            src={post.image}
                            alt={post.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-[#ededf1] pt-3.5 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#464555]">
                        <span
                          className="material-icons text-[16px] text-[#777587]"
                          aria-hidden="true"
                        >
                          chat_bubble_outline
                        </span>
                        {post.comments.length}{" "}
                        {post.comments.length === 1 ? "comment" : "comments"}
                      </span>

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
                ))}
              </section>
            )}
          </div>
        )}

        {/* TAB 2: Community Live Chat */}
        {activeTab === "chat" && (
          <section className="overflow-hidden rounded-2xl border border-[#c7c4d8] bg-white">
            {/* Chat Room Header */}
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

              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c7c4d8] bg-[#f9f9fd] px-3 py-1 text-xs font-medium text-[#464555]">
                <span>Public Channel</span>
                <span
                  className="material-icons text-[14px] text-brand-700"
                  aria-hidden="true"
                >
                  lock_open
                </span>
              </span>
            </div>

            {/* Guidelines Notice */}
            <div className="flex items-center gap-2 border-y border-[#e2e2e6] bg-[#f3f3f7] px-5 py-3 text-xs text-[#464555]">
              <span
                className="material-icons text-[16px] text-brand-700"
                aria-hidden="true"
              >
                campaign
              </span>
              <p>
                <strong className="text-[#1a1c1f]">Note:</strong> Messages are
                visible to members of the CookConnect community. Keep
                discussions friendly, respectful, and focused on cooking!
              </p>
            </div>

            {/* Messages Stream */}
            <div className="flex max-h-[520px] flex-col gap-5 overflow-y-auto p-5 sm:p-6">
              {messages.map((msg) =>
                msg.isOwn ? (
                  <div
                    key={msg.id}
                    className="flex items-start justify-end gap-3"
                  >
                    <div className="flex max-w-xl flex-col items-end gap-1.5">
                      <div className="flex items-center gap-2 text-xs">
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
                      </div>
                      <div className="rounded-xl border border-[#e2e2e6] bg-white px-4 py-3 text-sm leading-relaxed text-[#1a1c1f]">
                        {msg.text}
                      </div>
                    </div>
                  </div>
                ),
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSendChat}
              className="border-t border-[#e2e2e6] bg-white p-4"
            >
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Type a message to the community... (Press Enter to send)"
                  className="h-11 min-w-0 flex-1 rounded-lg border border-[#c7c4d8] bg-white px-4 text-base text-[#1a1c1f] outline-none placeholder:text-[#8c8d8f] focus:border-brand-600 focus:ring-2 focus:ring-brand-100 sm:text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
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
              <div className="mt-2 flex items-center justify-between text-[11px] text-[#777587]">
                <span>Real-time cook room</span>
                <span>Press Enter to send</span>
              </div>
            </form>
          </section>
        )}
      </div>

      {/* Start New Discussion Modal */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-post-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          onClick={() => setCreateOpen(false)}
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
                Start a New Discussion
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Close modal"
                className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[#777587] hover:bg-[#f3f3f7]"
              >
                <span className="material-icons text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <form
              onSubmit={handleCreatePost}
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
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  placeholder="e.g., Best one-pan dinner for busy exam nights?"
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
                  value={newPostTopic}
                  onChange={(e) => setNewPostTopic(e.target.value)}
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
                  value={newPostBody}
                  onChange={(e) => setNewPostBody(e.target.value)}
                  placeholder="Share your question, tip, or cooking hack..."
                  className="rounded-lg border border-[#c7c4d8] p-3 text-base text-[#1a1c1f] outline-none focus:border-brand-600 sm:text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="h-10 cursor-pointer rounded-lg border border-[#c7c4d8] px-4 text-sm font-medium text-[#464555] hover:bg-[#f3f3f7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 cursor-pointer rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  Post Discussion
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
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${activePost.avatarBg} ${activePost.avatarText}`}
                >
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
                  src={activePost.image}
                  alt={activePost.title}
                  className="max-h-60 w-full rounded-xl object-cover"
                />
              )}

              <div className="flex flex-col gap-3 border-t border-[#ededf1] pt-4">
                <h3 className="font-display text-sm font-bold text-[#1a1c1f]">
                  Replies ({activePost.comments.length})
                </h3>

                {activePost.comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="rounded-lg border border-[#e2e2e6] bg-[#f9f9fd] p-3.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#1a1c1f]">
                        {comment.author}
                      </span>
                      <span className="text-[#777587]">{comment.timeAgo}</span>
                    </div>
                    <p className="mt-1 text-sm text-[#464555]">
                      {comment.text}
                    </p>
                  </div>
                ))}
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
                className="h-10 shrink-0 cursor-pointer rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Reply
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
