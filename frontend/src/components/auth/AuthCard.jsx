import { Link } from "react-router-dom";
import Footer from "../layout/Footer";

export default function AuthCard({
  title,
  subtitle,
  children,
  footer,
  highlights,
  accentBullets = false,
}) {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-hidden bg-[#f9f9fd] text-[#1a1c1f]">
      {/* Compact Mobile/Tablet Brand Bar (below lg) */}
      <header className="border-b border-[#e9e7ef] bg-white/95 backdrop-blur lg:hidden">
        <div className="mx-auto flex h-16 max-w-lg items-center justify-between px-4 sm:px-6">
          <Link to="/" className="inline-flex items-center">
            <img
              src="/images/cookconnect-logo.png"
              alt="CookConnect"
              className="h-8 w-auto object-contain sm:h-9"
            />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#464555] transition-colors hover:bg-[#f3f3f7] hover:text-brand-600"
          >
            <span className="material-icons text-[16px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Home</span>
          </Link>
        </div>
      </header>

      <main className="grid flex-1 lg:grid-cols-2">
        {/* Left Brand & Illustration Column (Desktop Split Screen) */}
        <section className="relative hidden flex-col justify-center overflow-hidden border-r border-[#e9e7ef] bg-[#f8f8fa] lg:flex lg:px-10 lg:py-10 xl:px-14 xl:py-12">
          {/* Decorative soft lavender blobs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-[#efefff]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -bottom-24 size-80 rounded-full bg-[#f0efff]"
          />

          <div className="relative z-10 mx-auto flex w-full max-w-[520px] flex-col gap-5 xl:gap-6">
            <Link to="/" className="inline-flex w-fit items-center">
              <img
                src="/images/cookconnect-logo.png"
                alt="CookConnect"
                className="h-10 w-auto object-contain"
              />
            </Link>

            <div className="flex flex-col gap-2.5">
              <h1 className="font-display text-3xl font-bold tracking-tight text-[#111827] xl:text-[42px] xl:leading-tight">
                {accentBullets ? (
                  <>
                    Connect{" "}
                    <span className="font-extrabold text-brand-600">&bull;</span>{" "}
                    Cook{" "}
                    <span className="font-extrabold text-brand-600">&bull;</span>{" "}
                    Share
                  </>
                ) : (
                  "Connect \u2022 Cook \u2022 Share"
                )}
              </h1>
              <p className="text-base leading-relaxed text-[#374151] xl:text-lg">
                Share your recipes, discover new flavours, and connect with
                fellow food lovers.
              </p>
            </div>

            <div className="rounded-2xl border border-[#c7c4d8] bg-white p-2.5">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#f3f3f7]">
                <img
                  src="/images/hero-cooking.png"
                  alt="People cooking and sharing meals together in a kitchen"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {highlights && highlights.length > 0 && (
              <ul className="mt-1 flex flex-col gap-2.5">
                {highlights.map((item) => (
                  <li key={item.text} className="flex items-center gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                      <span
                        className="material-icons text-[17px]"
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                    </span>
                    <span className="text-sm font-medium text-[#1a1c1f]">
                      {item.text}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Right Form Card Column (Above the Fold on Mobile & Tablet) */}
        <section className="relative flex items-center justify-center bg-[#f9f9fd] px-4 py-8 sm:px-6 sm:py-12 lg:px-8 xl:px-12">
          {/* Subtle mobile background accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-[#efefff] lg:hidden"
          />

          <div className="relative z-10 w-full max-w-[448px] rounded-xl border border-[#c7c4d8] bg-white p-5 shadow-xs sm:p-8 xl:p-10">
            <div className="flex flex-col gap-1">
              <h2 className="font-display text-xl font-bold text-[#1a1c1f] sm:text-2xl">
                {title}
              </h2>
              <p className="text-sm text-[#464555]">{subtitle}</p>
            </div>

            <div className="mt-6 sm:mt-7">{children}</div>

            {footer && (
              <div className="mt-5 text-center text-sm text-[#464555]">
                {footer}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
