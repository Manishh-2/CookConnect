import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function GuestRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center p-10 text-sm font-medium text-[#464555]">
        Loading...
      </div>
    );
  }

  if (user) {
    const isAdmin = user.role === "admin";
    const defaultPath = isAdmin ? "/admin" : "/";
    const fromPath = location.state?.from?.pathname;

    const canUseFrom =
      Boolean(fromPath) &&
      (isAdmin ? fromPath.startsWith("/admin") : !fromPath.startsWith("/admin"));

    return <Navigate to={canUseFrom ? fromPath : defaultPath} replace />;
  }

  return <Outlet />;
}
