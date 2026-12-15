import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const adminNavLinks = [
  { label: "Dashboard", to: "/admin", icon: "dashboard", exact: true },
  { label: "Users", to: "/admin/users", icon: "group" },
  { label: "Recipes", to: "/admin/recipes", icon: "restaurant_menu" },
  { label: "Community", to: "/admin/community", icon: "forum" },
  { label: "Moderation", to: "/admin/moderation", icon: "shield" },
];

function getInitials(name = "Admin") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "AD";
}

export default function AdminNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    function handleOutsideClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  async function handleLogout() {
    await logout();
    setMenuOpen(false);
    setMobileOpen(false);
    navigate("/login");
  }

  const displayName = user?.full_name || "Admin";
  const initials = getInitials(displayName);

  function isLinkActive(link) {
    if (link.exact) return pathname === link.to;
    return pathname === link.to || pathname.startsWith(`${link.to}/`);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#e2e2e6] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[76px] w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* CookConnect Logo */}
        <Link to="/admin" className="flex shrink-0 items-center">
          <img
            src="/images/cookconnect-logo.png"
            alt="CookConnect Admin"
            className="h-9 w-auto object-contain"
          />
        </Link>

        {/* Center Admin Navigation */}
        <nav
          aria-label="Admin navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          {adminNavLinks.map((link) => {
            const active = isLinkActive(link);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`relative flex items-center gap-1.5 py-1 text-[15px] transition-colors ${
                  active
                    ? "font-semibold text-brand-600"
                    : "font-medium text-[#464555] hover:text-brand-600"
                }`}
              >
                <span
                  className="material-icons text-[18px]"
                  aria-hidden="true"
                >
                  {link.icon}
                </span>
                <span>{link.label}</span>
                {active && (
                  <span className="absolute right-0 -bottom-2 left-0 h-[2px] rounded-full bg-brand-600" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Admin Account Dropdown */}
        <div className="relative hidden lg:block" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#e2e2e6] bg-white px-3 py-1.5 transition-colors hover:border-[#c7c4d8]"
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
              {initials}
            </span>
            <span className="text-[15px] font-medium text-[#1a1c1f]">
              {displayName}
            </span>
            <span
              className="material-icons text-[18px] text-[#777587]"
              aria-hidden="true"
            >
              arrow_drop_down
            </span>
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-52 rounded-xl border border-[#e2e2e6] bg-white p-1.5 shadow-lg">
              <Link
                to="/admin/profile"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#1a1c1f] transition-colors hover:bg-[#f3f3f7] hover:text-brand-600"
              >
                <span
                  className="material-icons text-[18px]"
                  aria-hidden="true"
                >
                  manage_accounts
                </span>
                Admin Profile
              </Link>
              <Link
                to="/"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#1a1c1f] transition-colors hover:bg-[#f3f3f7] hover:text-brand-600"
              >
                <span
                  className="material-icons text-[18px]"
                  aria-hidden="true"
                >
                  public
                </span>
                View Public Site
              </Link>
              <div className="my-1 border-t border-[#ededf1]" />
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#ba1a1a] transition-colors hover:bg-red-50"
              >
                <span
                  className="material-icons text-[18px]"
                  aria-hidden="true"
                >
                  logout
                </span>
                Log Out
              </button>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg px-3 text-sm font-semibold text-[#1a1c1f] hover:bg-[#f3f3f7] lg:hidden"
        >
          <span className="material-icons text-[22px]" aria-hidden="true">
            {mobileOpen ? "close" : "menu"}
          </span>
          <span>{mobileOpen ? "Close" : "Menu"}</span>
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#e2e2e6] bg-white lg:hidden">
          <div className="flex flex-col gap-1 px-4 py-3">
            {adminNavLinks.map((link) => {
              const active = isLinkActive(link);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-brand-50 font-semibold text-brand-600"
                      : "text-[#464555] hover:bg-[#f3f3f7]"
                  }`}
                >
                  <span
                    className="material-icons text-[18px]"
                    aria-hidden="true"
                  >
                    {link.icon}
                  </span>
                  {link.label}
                </Link>
              );
            })}
            <div className="mt-2 flex flex-col gap-1 border-t border-[#ededf1] pt-2">
              <Link
                to="/admin/profile"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[#1a1c1f] hover:bg-[#f3f3f7]"
              >
                <span
                  className="material-icons text-[18px]"
                  aria-hidden="true"
                >
                  manage_accounts
                </span>
                Admin Profile
              </Link>
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[#1a1c1f] hover:bg-[#f3f3f7]"
              >
                <span
                  className="material-icons text-[18px]"
                  aria-hidden="true"
                >
                  public
                </span>
                View Public Site
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#ba1a1a] hover:bg-red-50"
              >
                <span
                  className="material-icons text-[18px]"
                  aria-hidden="true"
                >
                  logout
                </span>
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
