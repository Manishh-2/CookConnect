import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const footerLinks = [
  { label: "Community Guidelines", to: "/guidelines", external: true },
  { label: "Privacy Policy", to: "/privacy", external: true },
  { label: "Terms of Service", to: "/terms", external: true },
  { label: "Support", href: "mailto:support@cookconnect.com" },
];

export default function Footer() {
  const { isAdmin } = useAuth();
  const { pathname } = useLocation();
  const inAdminView = isAdmin && pathname.startsWith("/admin");

  return (
    <footer id="contact" className="border-t border-[#e9e7ef] bg-white">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col items-center justify-between gap-4 px-4 py-6 text-center sm:px-6 lg:flex-row lg:px-10 lg:text-left 2xl:max-w-[1760px]">
        <div className="flex flex-wrap items-center justify-center gap-2.5 text-sm">
          <span className="font-display text-base font-bold text-brand-700">
            {inAdminView ? "CookConnect Admin" : "CookConnect"}
          </span>
          <span className="text-[#777587]" aria-hidden="true">
            |
          </span>
          <p className="text-[#464555]">
            &copy; 2026{" "}
            {inAdminView ? "CookConnect Admin Portal" : "CookConnect"}. All
            rights reserved.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] font-medium text-[#464555]"
        >
          {footerLinks.map((item) =>
            item.href ? (
              <a
                key={item.label}
                href={item.href}
                className="transition-colors hover:text-brand-600"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                to={item.to}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                className="transition-colors hover:text-brand-600"
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>
      </div>
    </footer>
  );
}
