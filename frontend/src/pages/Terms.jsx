import { Link } from "react-router-dom";
import Button from "../components/ui/Button";

const rules = [
  {
    number: "01",
    icon: "local_fire_department",
    title: "Don't Burn Down Your Kitchen",
    body: "We share recipes, not firefighting services. If your '5-minute crispy garlic toast' turns into charcoal because you got distracted scrolling reels, that's between you and your smoke alarm.",
  },
  {
    number: "02",
    icon: "restaurant",
    title: "Your Recipes Are Still Yours",
    body: "Whether it's Grandma's secret curry or a 2 AM instant-noodle masterpiece with three kinds of cheese, you keep ownership of what you post. You just let us display it on CookConnect so other hungry students can cook it too.",
  },
  {
    number: "03",
    icon: "lock",
    title: "Keep Your Account Safe",
    body: "Please don't make your password 'password123' or 'ilovefood'. You're responsible for your account—if your roommate logs in and posts a recipe for ketchup ice cream under your name, we can't undo the emotional damage.",
  },
  {
    number: "04",
    icon: "forum",
    title: "Keep the Spice in the Food, Not the Comments",
    body: "Helpful tips like 'try adding a squeeze of lemon!' are awesome. Starting a war over pineapple on pizza or roasting someone's chopping skills is not. Be kind to fellow home cooks.",
  },
  {
    number: "05",
    icon: "health_and_safety",
    title: "Allergies & Brave Substitutions",
    body: "Always double-check ingredients for allergies before cooking. And if you decide to swap sugar for salt or heavy cream for orange juice, you experiment at your own delicious (or questionable) risk.",
  },
  {
    number: "06",
    icon: "gavel",
    title: "No Spam or Kitchen Chaos",
    body: "Please don't spam, post fake links, or copy other people's recipes word-for-word without credit. If someone keeps causing chaos in the kitchen, we may take away their virtual apron and suspend the account.",
  },
];

export default function Terms() {
  return (
    <div className="mx-auto my-6 w-full max-w-[960px] px-4 sm:px-6 lg:px-0">
      <div className="flex flex-col gap-10 rounded-2xl bg-white px-6 py-8 sm:px-10 sm:py-12">
        {/* Header */}
        <section className="flex flex-col items-start gap-4 border-b border-[#ededf1] pb-8">

          <h1 className="font-display text-3xl font-bold tracking-tight text-[#1a1c1f] sm:text-4xl">
            Terms &amp; Conditions
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-[#464555]">
            No boring 40-page lawyer walls of text. Just the simple, human rules
            of the CookConnect kitchen—written so you can actually finish
            reading before your water boils.
          </p>

          <p className="text-xs font-medium text-[#777587]">
            Last updated: December 2026 &bull; Reading time: ~1 minute
          </p>
        </section>

        {/* TL;DR Callout */}
        <section className="flex flex-col gap-2 rounded-xl border border-[#c7c4d8] bg-[#f3f3f7] p-5 sm:flex-row sm:items-center sm:gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[#c7c4d8] bg-white text-brand-600">
            <span className="material-icons text-[22px]" aria-hidden="true">
              bolt
            </span>
          </span>
          <div className="flex flex-col gap-0.5">
            <h2 className="font-display text-base font-semibold text-[#1a1c1f]">
              The 5-Second TL;DR
            </h2>
            <p className="text-sm leading-relaxed text-[#464555]">
              Be nice, share real food, protect your password, don&apos;t blame
              us for burnt toast, and enjoy cooking with the community.
            </p>
          </div>
        </section>

        {/* Rules Grid */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {rules.map((rule) => (
            <article
              key={rule.number}
              className="flex flex-col gap-3 rounded-xl border border-[#c7c4d8] bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                  <span
                    className="material-icons text-[20px]"
                    aria-hidden="true"
                  >
                    {rule.icon}
                  </span>
                </span>
                <span className="font-display text-xs font-bold text-[#777587]">
                  RULE {rule.number}
                </span>
              </div>

              <h3 className="font-display text-lg font-semibold text-[#1a1c1f]">
                {rule.title}
              </h3>

              <p className="text-sm leading-relaxed text-[#464555]">
                {rule.body}
              </p>
            </article>
          ))}
        </section>

        {/* Bottom CTA */}
        <section className="flex flex-col items-center gap-4 rounded-xl border border-[#c7c4d8] bg-[#f3f3f7] px-6 py-8 text-center">
          <span className="text-3xl" aria-hidden="true">
            👨‍🍳
          </span>
          <h2 className="font-display text-xl font-semibold text-[#1a1c1f]">
            You actually read the whole thing!
          </h2>
          <p className="max-w-lg text-sm text-[#464555]">
            Respect. You officially read more Terms &amp; Conditions than 99% of
            the internet. Now go cook something awesome.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Button as={Link} to="/">
              Back to Home
            </Button>
            <Button as={Link} to="/register" variant="outline">
              Create an Account
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
