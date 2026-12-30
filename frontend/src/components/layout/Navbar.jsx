import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Button from "../ui/Button";
import Avatar from "../ui/Avatar";
import Logo from "../ui/Logo";
import { useAuth } from "../../hooks/useAuth";

const userNavLinks = [
  { label: "Home", to: "/", exact: true },
  { label: "Recipes", to: "/recipes" },
  { label: "Community", to: "/community" },
];

const adminNavLinks = [
  { label: "Dashboard", to: "/admin", icon: "dashboard", exact: true },
  { label: "Users", to: "/admin/users", icon: "group" },
  { label: "Recipes", to: "/admin/recipes", icon: "restaurant_menu" },
  { label: "Categories", to: "/admin/categories", icon: "category" },
  { label: "Community", to: "/admin/community", icon: "forum" },
  { label: "Moderation", to: "/admin/moderation", icon: "shield" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const menuRef = useRef(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, logout } = useAuth();

  function handleSearchSubmit(event) {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileOpen(false);
    if (trimmed) {
      navigate(`/recipes?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/recipes");
    }
  }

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
    const wasAdmin = isAdmin;
    await logout();
    setAccountOpen(false);
    setMobileOpen(false);
    navigate(wasAdmin ? "/login" : "/", { replace: true, state: null });
  }

  function isLinkActive(link) {
    if (link.exact) return pathname === link.to;
    return pathname === link.to || pathname.startsWith(`${link.to}/`);
  }

  const displayName = user?.full_name || user?.name || (isAdmin ? "Admin" : "Chef");
  const activeLinks = isAdmin ? adminNavLinks : userNavLinks;

  return (
    <header className="sticky top-0 z-30 border-b border-[#eeedf3] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[76px] w-full max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-10 2xl:max-w-[1760px]">
        {/* Unified Brand Logo */}
        <Link
          to={isAdmin ? "/admin" : "/"}
          className="flex shrink-0 items-center"
          aria-label={isAdmin ? "CookConnect Admin" : "CookConnect Home"}
        >
          <Logo subtitle={isAdmin ? "ADMIN PORTAL" : "RECIPE COMMUNITY"} />
        </Link>

        {/* Center Navigation (adapts by isAdmin) */}
        <nav
          aria-label={isAdmin ? "Admin navigation" : "Main navigation"}
          className="hidden items-center gap-6 md:flex lg:gap-7"
        >
          {activeLinks.map((link) => {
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
                {link.icon && (
                  <span
                    className="material-icons text-[18px]"
                    aria-hidden="true"
                  >
                    {link.icon}
                  </span>
                )}
                <span>{link.label}</span>
                {active && (
                  <span className="absolute right-0 -bottom-1 left-0 h-[2px] rounded-full bg-brand-600" />
                )}
              </Link>
            );
          })}

          {!isAdmin && (
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              className="relative flex w-52 items-center lg:w-64 xl:w-72"
            >
              <span
                className="material-icons pointer-events-none absolute left-3 text-[18px] text-[#777587]"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search recipes or ingredients..."
                aria-label="Search recipes or ingredients"
                className="h-10 w-full rounded-full border border-[#dddce8] bg-[#f8f8fb] pr-9 pl-9 text-sm text-[#1a1c1f] transition-colors outline-none placeholder:text-[#777587] focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-100"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 flex size-6 cursor-pointer items-center justify-center rounded-full text-[#777587] hover:bg-[#ededf1] hover:text-[#1a1c1f]"
                >
                  <span className="material-icons text-[16px]" aria-hidden="true">
                    close
                  </span>
                </button>
              )}
            </form>
          )}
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
                  pathname.startsWith("/profile") ||
                  pathname === "/admin/profile"
                    ? "border-brand-600 ring-1 ring-brand-200"
                    : "border-[#e9e7ef] hover:border-[#c7c4d8]"
                }`}
              >
                <Avatar user={user} size="sm" />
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
                <div className="absolute right-0 mt-2 w-52 rounded-xl border border-[#e9e7ef] bg-white p-1.5 shadow-lg">
                  {isAdmin ? (
                    <Link
                      to="/admin/profile"
                      onClick={() => setAccountOpen(false)}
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
                  ) : (
                    <>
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
                    </>
                  )}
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
            {!isAdmin && (
              <form
                onSubmit={handleSearchSubmit}
                role="search"
                className="relative mb-2 flex items-center"
              >
                <span
                  className="material-icons pointer-events-none absolute left-3 text-[18px] text-[#777587]"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search recipes or ingredients..."
                  aria-label="Search recipes or ingredients"
                  className="h-11 w-full rounded-lg border border-[#dddce8] bg-[#f8f8fb] pr-4 pl-10 text-base text-[#1a1c1f] outline-none placeholder:text-[#777587] focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-100"
                />
              </form>
            )}
            {activeLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-base font-medium ${
                  isLinkActive(link)
                    ? "bg-[#f3f3f7] text-brand-600"
                    : "text-[#1a1c1f] hover:bg-[#f3f3f7]"
                }`}
              >
                {link.icon && (
                  <span
                    className="material-icons text-[18px]"
                    aria-hidden="true"
                  >
                    {link.icon}
                  </span>
                )}
                <span>{link.label}</span>
              </Link>
            ))}

            <div className="mt-2 flex flex-col gap-2 border-t border-[#eeedf3] pt-3">
              {user ? (
                <>
                  <div className="flex items-center gap-2.5 px-3 py-1">
                    <Avatar user={user} size="sm" />
                    <span className="text-sm font-semibold text-[#1a1c1f]">
                      {displayName}
                    </span>
                  </div>
                  <Button
                    as={Link}
                    to={isAdmin ? "/admin/profile" : "/profile"}
                    variant="outline"
                    onClick={() => setMobileOpen(false)}
                  >
                    {isAdmin ? "Admin Profile" : "My Profile"}
                  </Button>
                  {!isAdmin && (
                    <Button
                      as={Link}
                      to="/dashboard"
                      variant="outline"
                      onClick={() => setMobileOpen(false)}
                    >
                      Dashboard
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
