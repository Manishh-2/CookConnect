import { Link } from "react-router-dom";
import Button from "../ui/Button";

const discussions = [
  {
    id: 1,
    author: "Elena Rostova",
    initial: "E",
    timeAgo: "2 hours ago",
    avatarBg: "bg-[#e2dfff]",
    avatarText: "text-[#4a3fe5]",
    message:
      '"Tried making sourdough bread for the first time following @Marco\'s beginner recipe! Crust turned out super crispy. Any tips for getting larger air pockets?"',
    comments: 8,
  },
  {
    id: 2,
    author: "Marcus Vance",
    initial: "M",
    timeAgo: "5 hours ago",
    avatarBg: "bg-[#e2dfff]",
    avatarText: "text-[#4f49cb]",
    message:
      '"What are your go-to quick 15-minute weeknight dinners during exam weeks? Looking for healthy suggestions that don\'t need exotic spices."',
    comments: 14,
  },
  {
    id: 3,
    author: "Ananya Roy",
    initial: "A",
    timeAgo: "Yesterday",
    avatarBg: "bg-[#ffdbc9]",
    avatarText: "text-[#974400]",
    message:
      '"Substituted coconut milk for heavy cream in the butter paneer recipe and it gave such a light, fragrant finish! Highly recommend trying it."',
    comments: 5,
  },
];

export default function CommunitySection() {
  return (
    <section id="community" className="scroll-mt-24 flex flex-col gap-6">
      <div className="flex flex-col gap-4 border-b border-[#ededf1] pb-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-2xl font-semibold text-[#1a1c1f]">
            From the Community
          </h2>
          <p className="text-sm text-[#464555]">
            Real conversations, kitchen tips, and meal queries from enthusiasts
            cooks.
          </p>
        </div>

        <Button
          as={Link}
          to="/community"
          variant="outline"
          className="min-h-9 w-fit px-4 py-2 text-sm"
        >
          Visit Community
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {discussions.map((post) => (
          <article
            key={post.id}
            className="flex flex-col justify-between gap-5 rounded-xl border border-[#c7c4d8] bg-white p-6"
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-medium ${post.avatarBg} ${post.avatarText}`}
                >
                  {post.initial}
                </span>
                <div className="flex flex-col">
                  <h3 className="font-display text-base font-semibold text-[#1a1c1f]">
                    {post.author}
                  </h3>
                  <span className="text-xs font-medium text-[#777587]">
                    {post.timeAgo}
                  </span>
                </div>
              </div>

              <p className="text-[15px] leading-relaxed text-[#1a1c1f]">
                {post.message}
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-[#ededf1] pt-3 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 text-brand-800">
                <span className="material-icons text-[16px]" aria-hidden="true">
                  chat_bubble_outline
                </span>
                {post.comments} comments
              </span>
              <Link
                to="/community"
                className="text-[#777587] transition-colors hover:text-brand-600"
              >
                Reply
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
