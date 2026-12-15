import { useMemo, useState } from "react";
import Alert from "../components/ui/Alert";
import { useDebounce } from "../hooks/useDebounce";

const PAGE_SIZE = 5;

const CATEGORIES = [
  "Kitchen Tips",
  "Dorm Cooking",
  "Budget & Pantry",
  "Ingredient Swaps",
  "Kitchen Gear",
];

const INITIAL_DISCUSSIONS = [
  {
    id: "CC-74892",
    author: "Josh Davis",
    handle: "@josh_d",
    initials: "JD",
    avatarBg: "bg-[#4a3fe5]",
    joined: "Oct 2024",
    postedAt: "May 18, 2025, 10:15 AM",
    date: "May 18, 2025",
    category: "Kitchen Tips",
    title: "Best spices for basic dorm pantry?",
    preview:
      "Looking for 4-5 versatile spices that make simple rice, pasta, and eggs taste amazing in a dorm.",
    body: "I'm setting up my small dorm pantry on a tight budget. Beyond black pepper and table salt, what are 4-5 versatile spices and seasonings that make simple rice, pasta, and eggs taste amazing without breaking the bank?",
    media: {
      url: "/images/dorm-spice-setup.png",
      filename: "dorm_spice_setup.jpg",
      meta: "1.4 MB • 1920×1080",
    },
    comments: [
      {
        id: 101,
        author: "Elena Rostova",
        time: "10:28 AM",
        text: "Smoked paprika and garlic powder are non-negotiable! They elevate plain eggs and frozen hashbrowns immediately.",
      },
      {
        id: 102,
        author: "Tariq Mansoor",
        time: "11:05 AM",
        text: "Ground cumin and red chili flakes. If you can get Italian seasoning mix in bulk, it covers practically all sauces.",
      },
      {
        id: 103,
        author: "Chloe Nguyen",
        time: "11:42 AM",
        text: "Check the international aisle at the supermarket instead of the mainstream baking aisle, you get 3x more oregano and curry powder for half price.",
      },
    ],
  },
  {
    id: "CC-74889",
    author: "Karen Lee",
    handle: "@karen_cooks",
    initials: "KL",
    avatarBg: "bg-[#645cff]",
    joined: "Sep 2024",
    postedAt: "May 17, 2025, 4:40 PM",
    date: "May 17, 2025",
    category: "Dorm Cooking",
    title: "Induction cooker safety tips in campus dorms",
    preview:
      "Sharing a quick checklist for ventilation, surge protection, and cookware that works safely on portable induction burners.",
    body: "After cooking in dorm halls for two semesters, here are my top safety tips for portable induction burners: always use flat magnetic-bottom pans, keep 6 inches of clearance around vents, and never plug into daisy-chained power strips.",
    media: null,
    comments: [
      {
        id: 201,
        author: "David Kim",
        time: "5:12 PM",
        text: "Great reminder about flat-bottom pans! My cheap aluminum pot wouldn't even heat up until I switched to stainless steel.",
      },
      {
        id: 202,
        author: "Priya Patel",
        time: "6:04 PM",
        text: "Opening the window even a crack before frying garlic saves the entire hallway from smelling like onions.",
      },
    ],
  },
  {
    id: "CC-74875",
    author: "Marcus Thorne",
    handle: "@m_thorne",
    initials: "MT",
    avatarBg: "bg-[#974400]",
    joined: "Nov 2024",
    postedAt: "May 16, 2025, 2:10 PM",
    date: "May 16, 2025",
    category: "Budget & Pantry",
    title: "Batch-prepping weekly meals under $35",
    preview:
      "Sharing my grocery breakdown for 5 lunches and 5 dinners using oats, eggs, chickpeas, and frozen greens.",
    body: "Here is my weekly $35 student grocery plan: rolled oats, a dozen eggs, 2 cans of chickpeas, brown rice, frozen spinach, carrots, and tortillas. You can mix and match bowls, wraps, and stir-fries all week.",
    media: null,
    comments: [
      {
        id: 301,
        author: "Alex Rivera",
        time: "3:00 PM",
        text: "Adding a jar of peanut butter to this list gives you easy satay sauce and breakfast toppings too!",
      },
    ],
  },
  {
    id: "CC-74861",
    author: "Samantha Liu",
    handle: "@sam_liu",
    initials: "SL",
    avatarBg: "bg-[#4f49cb]",
    joined: "Jan 2025",
    postedAt: "May 15, 2025, 8:20 PM",
    date: "May 15, 2025",
    category: "Ingredient Swaps",
    title: "Can I swap Greek yogurt for sour cream in wraps?",
    preview:
      "Is plain Greek yogurt a 1:1 substitute in spicy bean wraps or does it need lime juice to match the tang?",
    body: "Making spicy black bean wraps tonight and realized I'm out of sour cream. Has anyone swapped in plain Greek yogurt 1:1? Should I add a squeeze of lime and pinch of salt?",
    media: null,
    comments: [
      {
        id: 401,
        author: "Ananya Roy",
        time: "8:35 PM",
        text: "100% yes! Plain Greek yogurt + lime juice + pinch of cumin tastes even better than sour cream and adds extra protein.",
      },
    ],
  },
  {
    id: "CC-74850",
    author: "Derek Brooks",
    handle: "@dbrooks",
    initials: "DB",
    avatarBg: "bg-[#464555]",
    joined: "Aug 2024",
    postedAt: "May 14, 2025, 1:05 PM",
    date: "May 14, 2025",
    category: "Kitchen Gear",
    title: "Why a $20 mini rice cooker beats every other dorm gadget",
    preview:
      "From steamed veggies and poached eggs to single-serve noodle soup, here are 5 ways I use mine daily.",
    body: "Honestly, a basic one-button mini rice cooker is the MVP of college cooking. Beyond rice, you can cook quinoa, steam dumplings in the top basket, or make quick one-pot ramen with veggies.",
    media: null,
    comments: [
      {
        id: 501,
        author: "Sarah Jenkins",
        time: "1:45 PM",
        text: "Throwing a whole tomato with olive oil and garlic on top of the rice before hitting cook is life-changing.",
      },
    ],
  },
];

export default function AdminCommunity() {
  const [discussions, setDiscussions] = useState(INITIAL_DISCUSSIONS);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  const [inspectingId, setInspectingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const debouncedSearch = useDebounce(search, 250);

  const filteredDiscussions = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return discussions.filter((post) => {
      if (category && post.category !== category) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.preview.toLowerCase().includes(q) ||
        post.author.toLowerCase().includes(q) ||
        post.handle.toLowerCase().includes(q)
      );
    });
  }, [discussions, debouncedSearch, category]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredDiscussions.length / PAGE_SIZE),
  );
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedDiscussions = filteredDiscussions.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  const inspectingPost =
    discussions.find((post) => post.id === inspectingId) || null;

  function handleDeleteDiscussion(post) {
    setDiscussions((prev) => prev.filter((item) => item.id !== post.id));
    setConfirmDeleteId(null);
    if (inspectingId === post.id) {
      setInspectingId(null);
    }
    setNotice(`Deleted discussion "${post.title}"`);
  }

  function handleRemoveComment(postId, commentId) {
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
  }

  return (
    <div className="mx-auto my-6 w-full max-w-[1280px] px-4 sm:px-6 lg:px-0">
      <div className="flex flex-col gap-6 rounded-2xl bg-white p-5 sm:p-8">
        {/* Header */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl font-bold text-[#1a1c1f] sm:text-4xl">
              Community Management
            </h1>
            <p className="text-sm text-[#464555] sm:text-base">
              Manage community discussions and cooking experiences.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[#e2e2e6] px-3 py-1.5">
            <span
              className="size-2 rounded-full bg-brand-600"
              aria-hidden="true"
            />
            <span className="text-xs font-medium text-[#464555] sm:text-sm">
              Live Board System
            </span>
          </div>
        </section>

        <Alert type="success">{notice}</Alert>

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
              {filteredDiscussions.length} active discussions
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
                {paginatedDiscussions.length === 0 && (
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
                        <span
                          className={`flex size-9 shrink-0 items-center justify-center rounded-full font-display text-sm font-semibold text-white ${post.avatarBg}`}
                        >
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
                              className="cursor-pointer rounded-lg border border-[#c7c4d8] px-2 py-1.5 text-xs font-medium text-[#464555]"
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
                {filteredDiscussions.length === 0 ? 0 : startIndex + 1}
              </strong>{" "}
              to{" "}
              <strong className="text-[#1a1c1f]">
                {Math.min(startIndex + PAGE_SIZE, filteredDiscussions.length)}
              </strong>{" "}
              of{" "}
              <strong className="text-[#1a1c1f]">
                {filteredDiscussions.length}
              </strong>{" "}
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
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#c7c4d8] bg-[#f3f3f7] px-6 py-5">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full border border-[#c7c4d8] bg-[#e2e2e6] px-2.5 py-0.5 font-medium text-brand-800">
                    {inspectingPost.category}
                  </span>
                  <span className="font-medium text-[#777587]">
                    Post ID: {inspectingPost.id}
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

            {/* Modal Scrollable Body */}
            <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-6">
              {/* Author Summary Card */}
              <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#c7c4d8] bg-[#f9f9fd] p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex size-12 shrink-0 items-center justify-center rounded-full font-display text-base font-bold text-white ${inspectingPost.avatarBg}`}
                  >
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
                      Joined {inspectingPost.joined} &bull; Posted{" "}
                      {inspectingPost.postedAt}
                    </p>
                  </div>
                </div>
                <span className="w-fit rounded bg-brand-100 px-2.5 py-1 text-xs font-medium text-[#0f0069]">
                  Active Contributor
                </span>
              </div>

              {/* Original Post */}
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium text-[#1a1c1f]">
                  Original Post
                </p>
                <div className="rounded-lg border border-[#c7c4d8] bg-[#f3f3f7] p-4 text-sm leading-relaxed text-[#1a1c1f]">
                  {inspectingPost.body}
                </div>
              </div>

              {/* Attached Media */}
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
                      <p className="text-xs font-medium text-[#777587]">
                        {inspectingPost.media.meta}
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

              {/* Discussion Comments */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs">
                  <p className="text-sm font-medium text-[#1a1c1f]">
                    Discussion Comments ({inspectingPost.comments.length} shown)
                  </p>
                  <span className="font-medium text-[#777587]">
                    {inspectingPost.comments.length} total comments
                  </span>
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

            {/* Modal Footer */}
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
