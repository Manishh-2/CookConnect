import { Outlet } from "react-router-dom";
import AdminNavbar from "./AdminNavbar";
import AdminFooter from "./AdminFooter";

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f3f4f6] text-[#1a1c1f]">
      <AdminNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <AdminFooter />
    </div>
  );
}
