import { Link } from "react-router-dom";
import Button from "../components/ui/Button";

const principles = [
  {
    number: "01",
    icon: "favorite",
    title: "Be Welcoming to Every Skill Level",
    body: "Whether someone is boiling pasta for the first time or perfecting sourdough from scratch, keep feedback encouraging and respectful. Constructive tips beat harsh criticism every time.",
  },
  {
    number: "02",
    icon: "photo_camera",
    title: "Share Real Photos & Honest Credit",
    body: "Upload genuine photos of your own cooking (JPG, PNG, or WebP) on recipes and Cooking Experiences. If your dish is inspired by another chef or family member, give them a quick shoutout.",
  },
  {
    number: "03",
    icon: "fact_check",
    title: "Keep Recipes Accurate & Safe",
    body: "List key ingredients clearly—especially common allergens like nuts, dairy, gluten, or shellfish—and double-check cooking times and temperatures before publishing.",
  },
  {
    number: "04",
    icon: "chat",
    title: "Keep Community Chat Friendly & On-Topic",
    body: "Use the Community Feed and Live Chat for meal ideas, substitutions, kitchen gear questions, and encouragement. No spam links, self-promotion, or off-topic clutter.",
  },
  {
    number: "05",
    icon: "shield",
    title: "How Moderation Works",
    body: "CookConnect administrators review flagged reviews, comments, posts, and chat messages to keep the platform safe. Repeated violations or abusive language may result in content removal or account suspension.",
  },
];

export default function Guidelines() {
  return (
    <div className="mx-auto my-6 w-full max-w-[960px] px-4 sm:px-6 lg:px-0">
      <div className="flex flex-col gap-10 rounded-2xl bg-white px-6 py-8 sm:px-10 sm:py-12">
        {/* Header */}
        <section className="flex flex-col items-start gap-4 border-b border-[#eceae4] pb-8">
          <p className="text-xs font-semibold tracking-widest uppercase text-brand-700">
            CookConnect Kitchen Standards
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#1a1c1f] sm:text-4xl">
            Community Guidelines
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#464555]">
            CookConnect is built for sharing reliable recipes, honest tweaks,
            and warm kitchen conversations. Follow these simple standards so
            everyone feels at home here.
          </p>
        </section>

        {/* Guidelines List */}
        <section className="grid gap-5">
          {principles.map((item) => (
            <article
              key={item.number}
              className="flex flex-col gap-4 rounded-xl border border-[#e3e1eb] bg-[#faf9f6] p-6 sm:flex-row sm:items-start"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                <span className="material-icons text-[22px]" aria-hidden="true">
                  {item.icon}
                </span>
              </span>
              <div className="flex flex-col gap-1.5">
                <p className="text-xs font-semibold tracking-wider uppercase text-brand-700">
                  Guideline {item.number}
                </p>
                <h2 className="font-display text-xl font-bold text-[#1a1c1f]">
                  {item.title}
                </h2>
                <p className="text-sm leading-relaxed text-[#464555] sm:text-base">
                  {item.body}
                </p>
              </div>
            </article>
          ))}
        </section>

        {/* Bottom CTA */}
        <section className="flex flex-col items-center justify-between gap-4 rounded-xl border border-[#e3e1eb] bg-white p-6 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1a1c1f]">
              Ready to jump back into the kitchen?
            </h2>
            <p className="mt-0.5 text-sm text-[#464555]">
              Explore recipes, post a cooking result, or join the discussion.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button as={Link} to="/community" variant="outline">
              Visit Community
            </Button>
            <Button as={Link} to="/recipes">
              Explore Recipes
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
