import { lazy, Suspense, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./routes/ProtectedRoute";
import GuestRoute from "./routes/GuestRoute";
import RoleRoute from "./routes/RoleRoute";
import { api } from "./api/client";

const Home = lazy(() => import("./pages/Home"));
const Terms = lazy(() => import("./pages/Terms"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Guidelines = lazy(() => import("./pages/Guidelines"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Recipes = lazy(() => import("./pages/Recipes"));
const ShareRecipe = lazy(() => import("./pages/ShareRecipe"));
const EditRecipe = lazy(() => import("./pages/EditRecipe"));
const RecipeDetail = lazy(() => import("./pages/RecipeDetail"));
const Community = lazy(() => import("./pages/Community"));
const Profile = lazy(() => import("./pages/Profile"));
const EditProfile = lazy(() => import("./pages/EditProfile"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminUsers = lazy(() => import("./pages/AdminUsers"));
const AdminRecipes = lazy(() => import("./pages/AdminRecipes"));
const AdminCategories = lazy(() => import("./pages/AdminCategories"));
const AdminCommunity = lazy(() => import("./pages/AdminCommunity"));
const AdminModeration = lazy(() => import("./pages/AdminModeration"));
const AdminProfile = lazy(() => import("./pages/AdminProfile"));

export default function App() {
  useEffect(() => {
    api("/health").then(console.log).catch(console.error);
  }, []);

  return (
    <Suspense
      fallback={
        <p className="p-10 text-center text-sm text-[#464555]">
          Loading page...
        </p>
      }
    >
      <Routes>
        {/* Unified User & Admin Layout (Role-based Navbar & Footer via isAdmin) */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/guidelines" element={<Guidelines />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/recipes" element={<Recipes />} />
            <Route path="/recipes/new" element={<ShareRecipe />} />
            <Route path="/recipes/:id/edit" element={<EditRecipe />} />
            <Route path="/recipes/:id" element={<RecipeDetail />} />
            <Route path="/community" element={<Community />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/profile/edit" element={<EditProfile />} />

            <Route element={<RoleRoute roles={["admin"]} />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/recipes" element={<AdminRecipes />} />
              <Route path="/admin/categories" element={<AdminCategories />} />
              <Route path="/admin/community" element={<AdminCommunity />} />
              <Route path="/admin/moderation" element={<AdminModeration />} />
              <Route path="/admin/profile" element={<AdminProfile />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Standalone Auth Split-Screen Routes */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
