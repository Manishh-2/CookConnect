import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Button from "../ui/Button";
import { useAuth } from "../../hooks/useAuth";

const navLinks = [
  { label: "Home", to: "/", isRoute: true },
  { label: "Recipes", to: "/recipes", isRoute: true },
  { label: "Community", to: "/community", isRoute: true },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const menuRef = useRef(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, logout } = useAuth();

  useEffect(() => {
    function handleOutsideClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setAccountOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  async function handleLogout() {
    await logout();
    setAccountOpen(false);
    setMobileOpen(false);
    navigate("/");
  }

  const displayName = user?.full_name || user?.name || "Chef";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-[#eeedf3] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[76px] w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Brand Logo */}
        <Link to="/" className="flex shrink-0 items-center">
          <img
            src="/images/cookconnect-logo.png"
            alt="CookConnect"
            className="h-9 w-auto object-contain"
          />
        </Link>

        {/* Center Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {navLinks.map((link) => {
            const isActive = link.isRoute && pathname === link.to;
            if (link.isRoute) {
              return (
                <Link
                  key={link.label}
                  to={link.to}
                  className={`relative py-1 text-base transition-colors ${
                    isActive
                      ? "font-semibold text-brand-600"
                      : "font-medium text-[#464555] hover:text-brand-600"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute right-0 -bottom-1 left-0 h-[2px] rounded-full bg-brand-600" />
                  )}
                </Link>
              );
            }
            return (
              <a
                key={link.label}
                href={link.to}
                className="py-1 text-base font-medium text-[#464555] transition-colors hover:text-brand-600"
              >
                {link.label}
              </a>
            );
          })}

          {isAdmin && (
            <Link
              to="/admin"
              className={`relative py-1 text-base transition-colors ${
                pathname.startsWith("/admin")
                  ? "font-semibold text-brand-600"
                  : "font-medium text-[#464555] hover:text-brand-600"
              }`}
            >
              Admin Portal
              {pathname.startsWith("/admin") && (
                <span className="absolute right-0 -bottom-1 left-0 h-[2px] rounded-full bg-brand-600" />
              )}
            </Link>
          )}

          <Link
            to="/recipes"
            className="flex items-center gap-1.5 py-1 text-base font-medium text-[#464555] transition-colors hover:text-brand-600"
          >
            <span className="material-icons text-[18px]" aria-hidden="true">
              search
            </span>
            <span>Search</span>
          </Link>
        </nav>

        {/* Right Account Area */}
        <div className="hidden items-center gap-3 md:flex" ref={menuRef}>
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((prev) => !prev)}
                aria-expanded={accountOpen}
                className={`relative flex cursor-pointer items-center gap-2.5 rounded-full border bg-white py-1.5 pr-3 pl-2 transition-colors ${
                  pathname.startsWith("/profile")
                    ? "border-brand-600 ring-1 ring-brand-200"
                    : "border-[#e9e7ef] hover:border-[#c7c4d8]"
                }`}
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-brand-600 font-display text-[15px] font-semibold text-white">
                  {initial}
                </span>
                <span className="text-[15px] font-medium text-[#1a1c1f]">
                  {displayName}
                </span>
                <span
                  className="material-icons text-[18px] text-[#464555]"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </button>

              {accountOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl border border-[#e9e7ef] bg-white p-1.5 shadow-lg">
                  <Link
                    to="/profile"
                    onClick={() => setAccountOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#1a1c1f] transition-colors hover:bg-[#f3f3f7] hover:text-brand-600"
                  >
                    <span
                      className="material-icons text-[18px]"
                      aria-hidden="true"
                    >
                      person
                    </span>
                    My Profile
                  </Link>
                  <Link
                    to="/dashboard"
                    onClick={() => setAccountOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#1a1c1f] transition-colors hover:bg-[#f3f3f7] hover:text-brand-600"
                  >
                    <span
                      className="material-icons text-[18px]"
                      aria-hidden="true"
                    >
                      dashboard
                    </span>
                    Dashboard
                  </Link>
                  <Link
                    to="/recipes"
                    onClick={() => setAccountOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#1a1c1f] transition-colors hover:bg-[#f3f3f7] hover:text-brand-600"
                  >
                    <span
                      className="material-icons text-[18px]"
                      aria-hidden="true"
                    >
                      restaurant_menu
                    </span>
                    Recipes
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#1a1c1f] transition-colors hover:bg-[#f3f3f7] hover:text-brand-600"
                    >
                      <span
                        className="material-icons text-[18px]"
                        aria-hidden="true"
                      >
                        admin_panel_settings
                      </span>
                      Admin Portal
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#1a1c1f] transition-colors hover:bg-red-50 hover:text-red-600"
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
          ) : (
            <>
              <Button as={Link} to="/login" variant="ghost">
                Log In
              </Button>
              <Button as={Link} to="/register">
                Sign Up
              </Button>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg px-3 text-sm font-semibold text-[#1a1c1f] hover:bg-[#f3f3f7] md:hidden"
        >
          <span className="material-icons text-[22px]" aria-hidden="true">
            {mobileOpen ? "close" : "menu"}
          </span>
          <span>{mobileOpen ? "Close" : "Menu"}</span>
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#eeedf3] bg-white md:hidden">
          <div className="flex flex-col gap-1 px-4 py-3">
            {navLinks.map((link) =>
              link.isRoute ? (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-base font-medium text-[#1a1c1f] hover:bg-[#f3f3f7]"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-base font-medium text-[#464555] hover:bg-[#f3f3f7]"
                >
                  {link.label}
                </a>
              )
            )}
            <div className="mt-2 flex flex-col gap-2 border-t border-[#eeedf3] pt-3">
              {user ? (
                <>
                  <p className="px-3 text-sm text-[#464555]">
                    Signed in as{" "}
                    <span className="font-semibold text-[#1a1c1f]">
                      {displayName}
                    </span>
                  </p>
                  <Button
                    as={Link}
                    to="/profile"
                    variant="outline"
                    onClick={() => setMobileOpen(false)}
                  >
                    My Profile
                  </Button>
                  <Button
                    as={Link}
                    to="/dashboard"
                    variant="outline"
                    onClick={() => setMobileOpen(false)}
                  >
                    Dashboard
                  </Button>
                  <Button
                    as={Link}
                    to="/recipes"
                    variant="outline"
                    onClick={() => setMobileOpen(false)}
                  >
                    Recipes
                  </Button>
                  {isAdmin && (
                    <Button
                      as={Link}
                      to="/admin"
                      variant="outline"
                      onClick={() => setMobileOpen(false)}
                    >
                      Admin Portal
                    </Button>
                  )}
                  <Button onClick={handleLogout}>Log Out</Button>
                </>
              ) : (
                <>
                  <Button
                    as={Link}
                    to="/login"
                    variant="outline"
                    onClick={() => setMobileOpen(false)}
                  >
                    Log In
                  </Button>
                  <Button
                    as={Link}
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                  >
                    Sign Up
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
