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
    const defaultPath = user.role === "admin" ? "/admin" : "/dashboard";
    const destination = location.state?.from?.pathname || defaultPath;
    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
}
