import { Link } from "react-router-dom";
import Button from "../components/ui/Button";

const sections = [
  {
    number: "01",
    icon: "badge",
    title: "What We Actually Collect",
    body: "Just the basics: your name, email, scrambled password, and the recipes or comments you choose to share. We don't ask for your star sign, your shoe size, or your 3 AM fridge habits.",
  },
  {
    number: "02",
    icon: "cookie",
    title: "Cookies (Sadly, Not Edible)",
    body: "We use secure httpOnly cookies just to remember that you're logged in—so you don't have to sign in every five minutes. Zero chocolate chips, and zero creepy ad-stalking across the internet.",
  },
  {
    number: "03",
    icon: "enhanced_encryption",
    title: "Your Password Stays Scrambled",
    body: "Like good breakfast eggs, your password is thoroughly scrambled (hashed) before it's stored. Even we can't read it—only verify that it matches when you log in.",
  },
  {
    number: "04",
    icon: "block",
    title: "Your Data Is Not on the Menu",
    body: "We never sell, rent, or trade your personal info to shady advertisers, spam bots, or rival cooking clubs. Your inbox deserves peace, not 47 emails about miracle blenders.",
  },
  {
    number: "05",
    icon: "public",
    title: "What Other Cooks Can See",
    body: "Your recipes, display name, and community comments are visible to other CookConnect members. Private stuff—like your password and behind-the-scenes account details—stays strictly in the back kitchen.",
  },
  {
    number: "06",
    icon: "manage_accounts",
    title: "You're the Head Chef of Your Data",
    body: "Want to update your details, change your password, or pack up your knives and leave? You're always in charge of your account and can request updates or deletion anytime.",
  },
];

export default function Privacy() {
  return (
    <div className="mx-auto my-6 w-full max-w-[960px] px-4 sm:px-6 lg:px-0">
      <div className="flex flex-col gap-10 rounded-2xl bg-white px-6 py-8 sm:px-10 sm:py-12">
        {/* Header */}
        <section className="flex flex-col items-start gap-4 border-b border-[#ededf1] pb-8">
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#1a1c1f] sm:text-4xl">
            Privacy Policy
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-[#464555]">
            No microscopic fine print, no sneaky trackers, and no selling your
            data to mystery spice merchants. Here&apos;s how CookConnect keeps
            your personal info safe and simple.
          </p>

          <p className="text-xs font-medium text-[#777587]">
            Last updated: December 2026 &bull; Reading time: ~1 minute
          </p>
        </section>

        {/* TL;DR Callout */}
        <section className="flex flex-col gap-2 rounded-xl border border-[#c7c4d8] bg-[#f3f3f7] p-5 sm:flex-row sm:items-center sm:gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[#c7c4d8] bg-white text-brand-600">
            <span className="material-icons text-[22px]" aria-hidden="true">
              verified_user
            </span>
          </span>
          <div className="flex flex-col gap-0.5">
            <h2 className="font-display text-base font-semibold text-[#1a1c1f]">
              The 5-Second TL;DR
            </h2>
            <p className="text-sm leading-relaxed text-[#464555]">
              We only collect what&apos;s needed to run your account, we hash
              your password, we use safe login cookies, and we never sell your
              info.
            </p>
          </div>
        </section>

        {/* Privacy Cards Grid */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {sections.map((item) => (
            <article
              key={item.number}
              className="flex flex-col gap-3 rounded-xl border border-[#c7c4d8] bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                  <span
                    className="material-icons text-[20px]"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                </span>
                <span className="font-display text-xs font-bold text-[#777587]">
                  PART {item.number}
                </span>
              </div>

              <h3 className="font-display text-lg font-semibold text-[#1a1c1f]">
                {item.title}
              </h3>

              <p className="text-sm leading-relaxed text-[#464555]">
                {item.body}
              </p>
            </article>
          ))}
        </section>

        {/* Bottom CTA */}
        <section className="flex flex-col items-center gap-4 rounded-xl border border-[#c7c4d8] bg-[#f3f3f7] px-6 py-8 text-center">
          <span className="text-3xl" aria-hidden="true">
            🍪
          </span>
          <h2 className="font-display text-xl font-semibold text-[#1a1c1f]">
            Still craving actual cookies?
          </h2>
          <p className="max-w-lg text-sm text-[#464555]">
            We can&apos;t send real chocolate chip cookies through your screen
            yet, but we definitely have dessert recipes waiting back home.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Button as={Link} to="/">
              Back to Home
            </Button>
            <Button as={Link} to="/terms" variant="outline">
              Read Terms &amp; Conditions
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
