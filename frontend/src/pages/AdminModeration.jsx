import { useMemo, useState } from "react";
import Alert from "../components/ui/Alert";
import { useDebounce } from "../hooks/useDebounce";

const TABS = [
  { id: "reviews", label: "Reviews", singular: "Review", icon: "rate_review" },
  {
    id: "comments",
    label: "Comments",
    singular: "Comment",
    icon: "chat_bubble",
  },
  {
    id: "posts",
    label: "Community Posts",
    singular: "Post",
    icon: "forum",
  },
  { id: "chat", label: "Live Chat", singular: "Message", icon: "chat" },
];

const REASONS = [
  "Off-topic commercial link / spam",
  "Abusive language",
  "Scam / misleading link",
];

const INITIAL_QUEUE = [
  {
    id: 1,
    tab: "reviews",
    initials: "G9",
    avatarBg: "bg-[#e8e8ec]",
    avatarText: "text-[#464555]",
    handle: "@guest_99",
    sublabel: "(Guest Reviewer)",
    contextLabel: "Recipe:",
    target: "5-Minute Mug Brownie",
    rating: 1,
    timeAgo: "Today, 13:45",
    text: '"Check out this free crypto link bit.ly/spam-link instead of making this..."',
    reason: "Off-topic commercial link / spam",
    reasonIcon: "flag",
  },
  {
    id: 2,
    tab: "reviews",
    initials: "CT",
    avatarBg: "bg-[#e2dfff]",
    avatarText: "text-[#4a3fe5]",
    handle: "@cook_t",
    sublabel: "(Member)",
    contextLabel: "Recipe:",
    target: "Creamy Tomato Pasta",
    rating: 1,
    timeAgo: "Today, 11:20",
    text: '"Worst recipe ever, completely inedible garbage—who even wrote this?"',
    reason: "Abusive language",
    reasonIcon: "report",
  },
  {
    id: 3,
    tab: "comments",
    initials: "SU",
    avatarBg: "bg-[#e8e8ec]",
    avatarText: "text-[#464555]",
    handle: "@skeptic_user",
    sublabel: "(Commenter)",
    contextLabel: "On Recipe:",
    target: "Garlic Butter Shrimp",
    rating: null,
    timeAgo: "2h ago",
    text: '"Scam alert! Don\'t trust this chef\'s cooking class link."',
    reason: "Scam / misleading link",
    reasonIcon: "flag",
  },
  {
    id: 4,
    tab: "posts",
    initials: "TS",
    avatarBg: "bg-[#ffdbc9]",
    avatarText: "text-[#974400]",
    handle: "@tea_seller",
    sublabel: "(Member)",
    contextLabel: "In Board:",
    target: "#Baking-Troubleshooting",
    rating: null,
    timeAgo: "4h ago",
    text: '"Selling weight loss tea and miracle baking supplements DM me!"',
    reason: "Off-topic commercial link / spam",
    reasonIcon: "flag",
  },
  {
    id: 5,
    tab: "chat",
    initials: "SB",
    avatarBg: "bg-[#e8e8ec]",
    avatarText: "text-[#464555]",
    handle: "@spambot",
    sublabel: "(Chat User)",
    contextLabel: "Channel:",
    target: "#general-kitchen-help",
    rating: null,
    timeAgo: "15m ago",
    text: '"Buy essay services here discount 50% link"',
    reason: "Off-topic commercial link / spam",
    reasonIcon: "flag",
  },
];

export default function AdminModeration() {
  const [queue, setQueue] = useState(INITIAL_QUEUE);
  const [activeTab, setActiveTab] = useState("reviews");
  const [search, setSearch] = useState("");
  const [reasonFilter, setReasonFilter] = useState("");
  const [notice, setNotice] = useState("");
  const [pendingRemoval, setPendingRemoval] = useState(null);

  const debouncedSearch = useDebounce(search, 250);

  const countsByTab = useMemo(() => {
    const counts = { reviews: 0, comments: 0, posts: 0, chat: 0 };
    for (const item of queue) {
      counts[item.tab] = (counts[item.tab] || 0) + 1;
    }
    return counts;
  }, [queue]);

  const activeItems = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return queue.filter((item) => {
      if (item.tab !== activeTab) return false;
      if (reasonFilter && item.reason !== reasonFilter) return false;
      if (!q) return true;
      return (
        item.handle.toLowerCase().includes(q) ||
        item.target.toLowerCase().includes(q) ||
        item.text.toLowerCase().includes(q) ||
        item.reason.toLowerCase().includes(q)
      );
    });
  }, [queue, activeTab, debouncedSearch, reasonFilter]);

  const otherTabs = TABS.filter((tab) => tab.id !== activeTab);
  const activeTabMeta = TABS.find((t) => t.id === activeTab) || TABS[0];

  function handleDismiss(item) {
    setQueue((prev) => prev.filter((entry) => entry.id !== item.id));
    setNotice(`Dismissed flag on ${item.handle}'s content.`);
  }

  function handleConfirmRemove() {
    if (!pendingRemoval) return;
    const removed = pendingRemoval;
    setQueue((prev) => prev.filter((entry) => entry.id !== removed.id));
    setPendingRemoval(null);
    setNotice(`Removed flagged content from "${removed.target}".`);
  }

  return (
    <div className="mx-auto my-6 w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1760px]">
      <div className="flex flex-col gap-8 rounded-2xl bg-white p-5 sm:p-8">
        {/* Header */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl font-bold text-[#1a1c1f] sm:text-4xl">
              Content Moderation
            </h1>
            <p className="text-sm text-[#464555] sm:text-base">
              Review and manage inappropriate community content.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#c7c4d8] bg-[#ededf1] px-3 py-1.5">
            <span className="text-xs font-medium text-[#464555]">
              {queue.length > 0
                ? `Queue Active: ${queue.length} ${queue.length === 1 ? "Item" : "Items"} Pending`
                : "Queue Clear: All Caught Up"}
            </span>
            <span
              className={`size-2 rounded-full ${
                queue.length > 0 ? "bg-[#bd5700]" : "bg-[#10b981]"
              }`}
              aria-hidden="true"
            />
          </div>
        </section>

        <Alert type="success">{notice}</Alert>

        {/* Queue Tabs */}
        <nav
          aria-label="Moderation categories"
          className="flex gap-6 overflow-x-auto border-b border-[#c7c4d8]"
        >
          {TABS.map((tab) => {
            const isActive = tab.id === activeTab;
            const count = countsByTab[tab.id] || 0;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex shrink-0 cursor-pointer items-center gap-2 border-b-2 px-1 pb-3 text-sm transition-colors ${
                  isActive
                    ? "border-brand-600 font-display font-semibold text-brand-600"
                    : "border-transparent font-medium text-[#464555] hover:text-[#1a1c1f]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    isActive
                      ? "bg-brand-600 text-white"
                      : "bg-[#e8e8ec] text-[#464555]"
                  }`}
                >
                  {isActive ? `${count} flagged` : count}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Active Queue Search + Flagged Cards */}
        <section className="flex flex-col gap-5">
          {/* Search & Reason Filter */}
          <div className="flex flex-col gap-3 rounded-xl border border-[#c7c4d8] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-[460px]">
              <span
                className="material-icons pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[20px] text-[#777587]"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search moderation queue by user, recipe or text..."
                className="h-11 w-full rounded-lg border border-[#c7c4d8] bg-[#f9f9fd] pr-4 pl-10 text-sm text-[#1a1c1f] outline-none placeholder:text-[#8c8d8f] focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-100"
              />
            </div>

            <div className="flex items-center gap-2.5">
              <span className="text-xs font-medium text-[#464555]">
                Filter by reason:
              </span>
              <select
                aria-label="Filter moderation queue by reason"
                value={reasonFilter}
                onChange={(e) => setReasonFilter(e.target.value)}
                className="h-11 rounded-lg border border-[#c7c4d8] bg-[#f9f9fd] px-3 text-sm text-[#1a1c1f] outline-none focus:border-brand-600 focus:bg-white"
              >
                <option value="">All Reasons</option>
                {REASONS.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Flagged Cards */}
          {activeItems.length === 0 ? (
            <div className="rounded-xl border border-[#c7c4d8] bg-[#f9f9fd] p-8 text-center">
              <p className="font-display text-base font-semibold text-[#1a1c1f]">
                No flagged {activeTabMeta.label.toLowerCase()} pending
              </p>
              <p className="mt-1 text-sm text-[#464555]">
                This moderation queue is clean.
              </p>
            </div>
          ) : (
            activeItems.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-5 rounded-xl border border-[#c7c4d8] bg-white p-5 sm:p-6 lg:flex-row lg:items-start"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  {/* Meta Header */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${item.avatarBg} ${item.avatarText}`}
                      >
                        {item.initials}
                      </span>
                      <div>
                        <span className="font-display text-sm font-semibold text-[#1a1c1f]">
                          {item.handle}
                        </span>
                        <span className="ml-1.5 text-xs text-[#464555]">
                          {item.sublabel}
                        </span>
                      </div>
                    </div>

                    <span className="text-[#c7c4d8]" aria-hidden="true">
                      &bull;
                    </span>

                    <div className="flex items-center gap-1.5 text-sm">
                      <span className="text-[#464555]">
                        {item.contextLabel}
                      </span>
                      <span className="font-medium text-brand-700">
                        &ldquo;{item.target}&rdquo;
                      </span>
                    </div>

                    {item.rating !== null && (
                      <>
                        <span className="text-[#c7c4d8]" aria-hidden="true">
                          &bull;
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1a1c1f]">
                          <span className="text-[#bd5700]">
                            {"★".repeat(item.rating)}
                            {"☆".repeat(5 - item.rating)}
                          </span>
                          <span>
                            {item.rating} {item.rating === 1 ? "Star" : "Stars"}
                          </span>
                        </span>
                      </>
                    )}

                    <span className="text-[#c7c4d8]" aria-hidden="true">
                      &bull;
                    </span>

                    <span className="text-xs text-[#464555]">
                      {item.timeAgo}
                    </span>
                  </div>

                  {/* Quoted Flagged Content */}
                  <p className="rounded-lg border border-[#c7c4d8] bg-[#f3f3f7] p-3.5 text-sm text-[#1a1c1f] sm:text-base">
                    {item.text}
                  </p>

                  {/* Flag Reason */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-[#464555]">
                      Flag Reason:
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-[#ffdad6] px-2.5 py-1 text-xs font-medium text-[#93000a]">
                      <span>{item.reason}</span>
                      <span
                        className="material-icons text-[14px]"
                        aria-hidden="true"
                      >
                        {item.reasonIcon}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleDismiss(item)}
                    className="h-9 cursor-pointer rounded-lg border border-[#c7c4d8] bg-white px-4 text-sm font-medium text-[#1a1c1f] transition-colors hover:bg-[#f3f3f7]"
                  >
                    Dismiss Flag
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingRemoval(item)}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#ba1a1a] px-4 text-sm font-medium text-white transition-colors hover:bg-red-800"
                  >
                    <span
                      className="material-icons text-[16px]"
                      aria-hidden="true"
                    >
                      delete
                    </span>
                    <span>Remove {activeTabMeta.singular}</span>
                  </button>
                </div>
              </article>
            ))
          )}
        </section>

        {/* Other Queue Previews */}
        <section className="flex flex-col gap-4 pt-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1a1c1f]">
              Other Queue Previews
            </h2>
            <p className="text-sm text-[#464555]">
              Pending moderation across comments, forum discussions, and live
              channels.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {otherTabs.map((tab) => {
              const items = queue.filter((q) => q.tab === tab.id);
              const first = items[0];

              return (
                <div
                  key={tab.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-[#c7c4d8] bg-white p-5"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className="flex cursor-pointer items-center gap-2 text-left"
                      >
                        <span
                          className="material-icons text-[20px] text-brand-700"
                          aria-hidden="true"
                        >
                          {tab.icon}
                        </span>
                        <span className="font-display text-base font-semibold text-[#1a1c1f] hover:text-brand-600">
                          {tab.label}
                        </span>
                      </button>

                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          items.length > 0
                            ? "bg-[#ffdad6] text-[#93000a]"
                            : "bg-[#ecfdf5] text-[#047857]"
                        }`}
                      >
                        {items.length} Flagged
                      </span>
                    </div>

                    {first ? (
                      <>
                        <div className="text-xs">
                          <p className="text-[#464555]">{first.contextLabel}</p>
                          <p className="font-medium text-[#1a1c1f]">
                            {first.target}
                          </p>
                        </div>

                        <p className="rounded-lg border border-[#c7c4d8] bg-[#f3f3f7] p-2.5 text-sm text-[#1a1c1f]">
                          {first.text}
                        </p>

                        <div className="text-xs">
                          <span className="text-[#464555]">
                            User: &bull; {first.timeAgo}
                          </span>
                          <p className="font-medium text-[#1a1c1f]">
                            {first.handle}
                          </p>
                        </div>
                      </>
                    ) : (
                      <p className="rounded-lg bg-[#f9f9fd] p-4 text-center text-xs text-[#777587]">
                        No pending items in {tab.label}.
                      </p>
                    )}
                  </div>

                  {first && (
                    <div className="flex items-center justify-end gap-2 border-t border-[#c7c4d8] pt-3 text-xs">
                      <button
                        type="button"
                        onClick={() => handleDismiss(first)}
                        className="cursor-pointer rounded px-2.5 py-1 text-[#464555] hover:bg-[#f3f3f7]"
                      >
                        Dismiss
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingRemoval(first)}
                        className="cursor-pointer rounded px-2.5 py-1 font-medium text-[#ba1a1a] hover:bg-red-50"
                      >
                        {tab.id === "chat" ? "Remove Message" : "Remove"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Confirm Content Removal Modal */}
      {pendingRemoval && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-removal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          onClick={() => setPendingRemoval(null)}
        >
          <div
            className="w-full max-w-[440px] rounded-xl border border-[#c7c4d8] bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3.5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#ffdad6] text-[#ba1a1a]">
                <span className="material-icons text-[22px]" aria-hidden="true">
                  warning
                </span>
              </span>
              <div>
                <h2
                  id="confirm-removal-title"
                  className="font-display text-lg font-bold text-[#1a1c1f]"
                >
                  Confirm Content Removal
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#464555]">
                  Are you sure you want to permanently remove this flagged
                  content by{" "}
                  <strong className="text-[#1a1c1f]">
                    {pendingRemoval.handle}
                  </strong>{" "}
                  from{" "}
                  <strong className="text-[#1a1c1f]">
                    &lsquo;{pendingRemoval.target}&rsquo;
                  </strong>
                  ? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingRemoval(null)}
                className="cursor-pointer rounded-lg border border-[#c7c4d8] px-4 py-2 text-sm font-medium text-[#1a1c1f] hover:bg-[#f3f3f7]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRemove}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#ba1a1a] px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
              >
                <span className="material-icons text-[16px]" aria-hidden="true">
                  delete
                </span>
                <span>Confirm &amp; Remove</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
