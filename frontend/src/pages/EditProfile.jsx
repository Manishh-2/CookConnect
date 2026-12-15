import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { changePassword } from "../api/auth";
import { validateChangePassword } from "../utils/validators";

const DEFAULT_BIO =
  "Computer Science sophomore passionate about quick, budget-friendly dorm recipes using simple pantry ingredients and an air fryer.";

const DEFAULT_LOCATION = "North Campus Hall, 3rd Floor Pod";

const COOKING_TAGS = [
  { id: "quick", label: "Quick & Easy (<20 mins)", icon: "bolt" },
  { id: "budget", label: "Budget Friendly ($)", icon: "payments" },
  { id: "airfryer", label: "Air Fryer Specialist", icon: "outdoor_grill" },
  { id: "dorm", label: "Dorm Friendly", icon: "apartment" },
  { id: "vegetarian", label: "Vegetarian Friendly", icon: "eco" },
  { id: "mealprep", label: "Meal Prep", icon: "calendar_month" },
  { id: "protein", label: "High Protein", icon: "set_meal" },
  { id: "five-ing", label: "5 Ingredients or Less", icon: "microwave" },
];

const DEFAULT_SELECTED_TAGS = [
  "quick",
  "budget",
  "airfryer",
  "dorm",
  "vegetarian",
  "mealprep",
];

const KITCHEN_APPLIANCES = [
  { id: "air_fryer", label: "Air Fryer", icon: "local_fire_department" },
  { id: "mini_fridge", label: "Mini Fridge", icon: "kitchen" },
  { id: "microwave", label: "Microwave", icon: "microwave" },
  {
    id: "induction",
    label: "Single Induction Cooker",
    icon: "electric_meter",
  },
];

const DEFAULT_APPLIANCES = [
  "air_fryer",
  "mini_fridge",
  "microwave",
  "induction",
];

function getProfileStorageKey(user) {
  return `cookconnect_profile_${user?.id || user?.email || "guest"}`;
}

function loadSavedProfile(user) {
  if (!user) return {};
  try {
    const raw = localStorage.getItem(getProfileStorageKey(user));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function EditProfile() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const initialSaved = loadSavedProfile(user);

  const [fullName, setFullName] = useState(
    initialSaved.fullName || user?.full_name || user?.name || "Manish Maharjan",
  );
  const [email, setEmail] = useState(
    initialSaved.email || user?.email || "manish.m@campus.edu",
  );
  const [location, setLocation] = useState(
    initialSaved.location || DEFAULT_LOCATION,
  );
  const [bio, setBio] = useState(initialSaved.bio || DEFAULT_BIO);
  const [avatarUrl, setAvatarUrl] = useState(initialSaved.avatarUrl || "");
  const [selectedTags, setSelectedTags] = useState(
    Array.isArray(initialSaved.tags)
      ? initialSaved.tags
      : DEFAULT_SELECTED_TAGS,
  );
  const [selectedAppliances, setSelectedAppliances] = useState(
    Array.isArray(initialSaved.appliances)
      ? initialSaved.appliances
      : DEFAULT_APPLIANCES,
  );

  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  // Change Password modal state
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordServerError, setPasswordServerError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);

  const initial = fullName.trim().charAt(0).toUpperCase() || "M";

  function toggleTag(id) {
    setSelectedTags((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function toggleAppliance(id) {
    setSelectedAppliances((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleAvatarPick(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setSaveError("Please select an image smaller than 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
        setSaveError("");
        setSaveMessage("Avatar updated! Click Save Changes to keep it.");
      }
    };
    reader.readAsDataURL(file);
  }

  function handleRemovePhoto() {
    setAvatarUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setSaveMessage("Avatar photo removed. Click Save Changes to apply.");
  }

  function handleSaveProfile(event) {
    event.preventDefault();
    setSaveError("");
    setSaveMessage("");

    if (fullName.trim().length < 2) {
      setSaveError("Full Name must be at least 2 characters.");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setSaveError("Please enter a valid contact email address.");
      return;
    }

    try {
      const payload = {
        fullName: fullName.trim(),
        email: email.trim(),
        location: location.trim(),
        bio: bio.trim(),
        avatarUrl,
        tags: selectedTags,
        appliances: selectedAppliances,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(getProfileStorageKey(user), JSON.stringify(payload));
      setSaveMessage(
        "Profile changes saved! Your updates are live across your profile.",
      );
    } catch {
      setSaveError(
        "Could not store profile photo locally (image may be too large). Try removing the photo or using a smaller image.",
      );
    }
  }

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  function openPasswordModal() {
    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setPasswordErrors({});
    setPasswordServerError("");
    setPasswordSuccess("");
    setPasswordModalOpen(true);
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    setPasswordServerError("");
    setPasswordSuccess("");

    const validationErrors = validateChangePassword(passwordForm);
    setPasswordErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setPasswordSubmitting(true);
    try {
      const data = await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
        confirmPassword: passwordForm.confirmPassword,
      });
      setPasswordSuccess(data.message || "Password updated successfully.");
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setPasswordServerError(
        err.message || "Could not update password. Please try again.",
      );
    } finally {
      setPasswordSubmitting(false);
    }
  }

  return (
    <div className="mx-auto my-6 w-full max-w-[1280px] px-4 sm:px-6 lg:px-0">
      <div className="flex flex-col gap-8 rounded-2xl bg-white p-5 sm:p-8">
        {/* Top Breadcrumb + Back Link */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs font-medium text-[#464555]"
          >
            <Link to="/" className="transition-colors hover:text-[#4a3fe5]">
              Home
            </Link>
            <span className="material-icons text-[14px]" aria-hidden="true">
              chevron_right
            </span>
            <Link
              to="/profile"
              className="transition-colors hover:text-[#4a3fe5]"
            >
              My Profile
            </Link>
            <span className="material-icons text-[14px]" aria-hidden="true">
              chevron_right
            </span>
            <span className="text-[#4a3fe5]">Edit Profile</span>
          </nav>

          <Link
            to="/profile"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4a3fe5] transition-colors hover:underline"
          >
            <span className="material-icons text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Profile</span>
          </Link>
        </div>

        {/* Page Heading */}
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-3xl font-bold text-[#1a1c1f] sm:text-4xl">
            Edit Profile
          </h1>
          <p className="text-base text-[#464555]">
            Manage your public cooking profile, culinary preferences, and
            student credentials.
          </p>
        </div>

        {saveMessage && <Alert variant="success">{saveMessage}</Alert>}
        {saveError && <Alert>{saveError}</Alert>}

        {/* Two-Column Content */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[384px_1fr]">
          {/* Left Sidebar */}
          <aside className="flex flex-col gap-6">
            {/* Profile Photo Card */}
            <section className="flex flex-col gap-4 rounded-2xl border border-[#e3e1eb] bg-white p-6">
              <h2 className="font-display text-base font-semibold text-[#1a1c1f]">
                Profile Photo
              </h2>

              <div className="flex flex-col items-center gap-5">
                <div className="relative size-28">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={fullName}
                      className="size-28 rounded-full border border-[#e3e1eb] object-cover"
                    />
                  ) : (
                    <div className="flex size-28 items-center justify-center rounded-full bg-[#645cff] font-display text-3xl font-bold text-white">
                      {initial}
                    </div>
                  )}
                  <span
                    className="absolute top-2 -right-0.5 flex size-8 items-center justify-center rounded-full border border-[#e9e7ef] bg-white text-[#4a3fe5] shadow-xs"
                    title="Verified account"
                  >
                    <span
                      className="material-icons text-[18px]"
                      aria-hidden="true"
                    >
                      verified
                    </span>
                  </span>
                </div>

                <p className="text-center text-xs font-medium text-[#464555]">
                  Visible on your recipes, forum posts, and cook reviews.
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarPick}
                  className="hidden"
                />

                <div className="flex w-full flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#c7c4d8] bg-white px-4 text-sm font-medium text-[#4a3fe5] transition-colors hover:border-[#4a3fe5] hover:bg-[#f6f5ff]"
                  >
                    <span>Change Avatar</span>
                    <span
                      className="material-icons text-[18px]"
                      aria-hidden="true"
                    >
                      photo_camera
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    disabled={!avatarUrl}
                    className="inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-medium text-[#464555] transition-colors hover:bg-[#f3f3f7] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span>Remove Photo</span>
                    <span
                      className="material-icons text-[16px]"
                      aria-hidden="true"
                    >
                      delete
                    </span>
                  </button>
                </div>
              </div>
            </section>

            {/* Verified Student Credentials Card */}
            <section className="relative overflow-hidden rounded-2xl border border-[#e3e1eb] bg-white p-6 pt-7">
              <div
                className="absolute inset-x-0 top-0 h-1.5 bg-[#645cff]"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e2dfff] px-3 py-1 text-xs font-medium text-[#0f0069]">
                    <span>
                      {isAdmin ? "Verified Admin" : "Verified Student"}
                    </span>
                    <span
                      className="material-icons text-[16px]"
                      aria-hidden="true"
                    >
                      {isAdmin ? "admin_panel_settings" : "school"}
                    </span>
                  </span>
                  <span className="text-xs font-medium text-[#4f49cb]">
                    Active
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#464555]">
                      Campus Organization
                    </p>
                    <p className="mt-0.5 font-display text-base font-semibold text-[#1a1c1f]">
                      University Campus Dining &amp; Cook Club
                    </p>
                  </div>

                  <div className="border-t border-[#ededf1] pt-3">
                    <p className="text-xs font-medium text-[#464555]">
                      Verified Student Email
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-[#1a1c1f]">
                      <span
                        className="material-icons text-[16px] text-[#4a3fe5]"
                        aria-hidden="true"
                      >
                        mail
                      </span>
                      <span className="truncate">
                        {user?.email || "manish.m@campus.edu"}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-lg border border-[#eeedf3] bg-[#f3f3f7] p-3">
                  <span
                    className="material-icons shrink-0 text-[18px] text-[#4a3fe5]"
                    aria-hidden="true"
                  >
                    info
                  </span>
                  <p className="text-xs font-medium leading-relaxed text-[#464555]">
                    Student status grants access to Budget Chef badges and dorm
                    ingredient swap groups.
                  </p>
                </div>
              </div>
            </section>

            {/* Account Security & Preferences Card */}
            <section className="flex flex-col gap-3 rounded-2xl border border-[#e3e1eb] bg-white p-6">
              <h2 className="font-display text-base font-semibold text-[#1a1c1f]">
                Account Security &amp; Preferences
              </h2>

              <ul className="flex flex-col divide-y divide-[#ededf1]">
                <li>
                  <button
                    type="button"
                    onClick={openPasswordModal}
                    className="flex w-full cursor-pointer items-center justify-between py-3 text-left transition-colors hover:text-[#4a3fe5]"
                  >
                    <span className="flex items-center gap-2.5 text-sm text-[#1a1c1f]">
                      <span
                        className="material-icons text-[20px] text-[#464555]"
                        aria-hidden="true"
                      >
                        lock_reset
                      </span>
                      <span>Change Password</span>
                    </span>
                    <span
                      className="material-icons text-[18px] text-[#c7c4d8]"
                      aria-hidden="true"
                    >
                      chevron_right
                    </span>
                  </button>
                </li>

                <li>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full cursor-pointer items-center justify-between py-3 text-left text-[#ba1a1a] transition-colors hover:opacity-80"
                  >
                    <span className="flex items-center gap-2.5 text-sm font-medium">
                      <span
                        className="material-icons text-[20px]"
                        aria-hidden="true"
                      >
                        logout
                      </span>
                      <span>Log Out</span>
                    </span>
                    <span
                      className="material-icons text-[18px]"
                      aria-hidden="true"
                    >
                      chevron_right
                    </span>
                  </button>
                </li>
              </ul>
            </section>
          </aside>

          {/* Right Form Column */}
          <form
            onSubmit={handleSaveProfile}
            className="flex flex-col gap-6"
            noValidate
          >
            {/* Section 1: Basic Information */}
            <section className="flex flex-col gap-6 rounded-2xl border border-[#e3e1eb] bg-white p-6 sm:p-8">
              <div className="border-b border-[#ededf1] pb-4">
                <h2 className="font-display text-xl font-semibold text-[#1a1c1f]">
                  Basic Information
                </h2>
                <p className="mt-1 text-sm text-[#464555]">
                  This details how other campus cooks find and identify you.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Full Name */}
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label
                    htmlFor="edit-full-name"
                    className="text-sm font-medium text-[#1a1c1f]"
                  >
                    Full Name <span className="text-[#ba1a1a]">*</span>
                  </label>
                  <input
                    id="edit-full-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="h-11 w-full rounded-lg border border-[#c7c4d8] bg-white px-3.5 text-base text-[#1a1c1f] transition-colors focus:border-[#645cff] focus:outline-none sm:text-sm"
                    required
                  />
                </div>

                {/* Contact Email */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="edit-contact-email"
                    className="text-sm font-medium text-[#1a1c1f]"
                  >
                    Contact Email
                  </label>
                  <input
                    id="edit-contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 w-full rounded-lg border border-[#c7c4d8] bg-white px-3.5 text-base text-[#1a1c1f] transition-colors focus:border-[#645cff] focus:outline-none sm:text-sm"
                  />
                  <p className="text-xs font-medium text-[#464555]">
                    Used for recipe inquiries and dining club notices.
                  </p>
                </div>

                {/* Dorm / Campus Location */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="edit-location"
                    className="text-sm font-medium text-[#1a1c1f]"
                  >
                    Dorm / Campus Location
                  </label>
                  <input
                    id="edit-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="h-11 w-full rounded-lg border border-[#c7c4d8] bg-white px-3.5 text-base text-[#1a1c1f] transition-colors focus:border-[#645cff] focus:outline-none sm:text-sm"
                  />
                  <p className="text-xs font-medium text-[#464555]">
                    Helps match pantry exchanges within walking distance.
                  </p>
                </div>

                {/* Chef Bio */}
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="edit-bio"
                      className="text-sm font-medium text-[#1a1c1f]"
                    >
                      Chef Bio
                    </label>
                    <span className="text-xs font-medium text-[#464555]">
                      {bio.length} / 250 characters
                    </span>
                  </div>
                  <textarea
                    id="edit-bio"
                    rows={3}
                    maxLength={250}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full rounded-lg border border-[#c7c4d8] bg-white px-3.5 py-2.5 text-base leading-relaxed text-[#1a1c1f] transition-colors focus:border-[#645cff] focus:outline-none sm:text-sm"
                  />
                </div>
              </div>
            </section>

            {/* Section 2: Cooking Preferences & Tags */}
            <section className="flex flex-col gap-6 rounded-2xl border border-[#e3e1eb] bg-white p-6 sm:p-8">
              <div className="border-b border-[#ededf1] pb-4">
                <h2 className="font-display text-xl font-semibold text-[#1a1c1f]">
                  Cooking Preferences &amp; Tags
                </h2>
                <p className="mt-1 text-sm text-[#464555]">
                  Select tags to personalize your feed and help others discover
                  your recipes.
                </p>
              </div>

              {/* Tag Pills */}
              <div className="flex flex-col gap-3">
                <p className="text-sm font-medium text-[#1a1c1f]">
                  Cooking Focus &amp; Dietary
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {COOKING_TAGS.map((tag) => {
                    const active = selectedTags.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => toggleTag(tag.id)}
                        aria-pressed={active}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                          active
                            ? "border-[#645cff] bg-[#645cff] text-white"
                            : "border-[#c7c4d8] bg-white text-[#464555] hover:border-[#645cff] hover:text-[#4a3fe5]"
                        }`}
                      >
                        <span>{tag.label}</span>
                        <span
                          className="material-icons text-[16px]"
                          aria-hidden="true"
                        >
                          {tag.icon}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Kitchen Appliances */}
              <div className="flex flex-col gap-3 border-t border-[#ededf1] pt-5">
                <div>
                  <p className="text-sm font-medium text-[#1a1c1f]">
                    My Kitchen Setup &amp; Appliances
                  </p>
                  <p className="mt-0.5 text-sm text-[#464555]">
                    Recipes requiring gear you don&apos;t own will display
                    helpful substitution alerts.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {KITCHEN_APPLIANCES.map((item) => {
                    const checked = selectedAppliances.includes(item.id);
                    return (
                      <label
                        key={item.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                          checked
                            ? "border-[#645cff] bg-[#f9f9ff]"
                            : "border-[#e3e1eb] bg-white hover:border-[#c7c4d8]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAppliance(item.id)}
                          className="size-4.5 rounded border-[#c7c4d8] accent-[#4a3fe5]"
                        />
                        <span
                          className="material-icons text-[20px] text-[#4a3fe5]"
                          aria-hidden="true"
                        >
                          {item.icon}
                        </span>
                        <span className="text-sm font-medium text-[#1a1c1f]">
                          {item.label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Bottom Action Bar */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e3e1eb] bg-white p-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 text-xs font-medium text-[#464555]">
                <span
                  className="material-icons shrink-0 text-[18px] text-[#4a3fe5]"
                  aria-hidden="true"
                >
                  published_with_changes
                </span>
                <span>
                  Changes will update across your recipes and community posts
                  instantly.
                </span>
              </div>

              <div className="flex shrink-0 items-center justify-end gap-3">
                <Link
                  to="/profile"
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-[#c7c4d8] bg-white px-5 text-sm font-medium text-[#4a3fe5] transition-colors hover:bg-[#f6f5ff]"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#645cff] px-6 text-sm font-medium text-white transition-colors hover:bg-[#4a3fe5]"
                >
                  <span>Save Changes</span>
                  <span
                    className="material-icons text-[18px]"
                    aria-hidden="true"
                  >
                    check
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Change Password Modal (wired to PATCH /api/auth/change-password) */}
      {passwordModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="change-password-heading"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#eeedf3] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-full bg-[#eeecff] text-[#4a3fe5]">
                  <span
                    className="material-icons text-[20px]"
                    aria-hidden="true"
                  >
                    lock_reset
                  </span>
                </span>
                <h2
                  id="change-password-heading"
                  className="font-display text-lg font-semibold text-[#1a1c1f]"
                >
                  Change Password
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[#777587] hover:bg-[#f3f3f7]"
                aria-label="Close change password modal"
              >
                <span className="material-icons text-[20px]">close</span>
              </button>
            </div>

            <form
              onSubmit={handlePasswordSubmit}
              className="mt-4 flex flex-col gap-4"
              noValidate
            >
              {passwordServerError && <Alert>{passwordServerError}</Alert>}
              {passwordSuccess && (
                <Alert variant="success">{passwordSuccess}</Alert>
              )}

              {/* Current Password */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="current-password"
                  className="text-sm font-medium text-[#1a1c1f]"
                >
                  Current Password
                </label>
                <div className="relative">
                  <input
                    id="current-password"
                    type={showPasswords.current ? "text" : "password"}
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        currentPassword: e.target.value,
                      }))
                    }
                    autoComplete="current-password"
                    className="h-11 w-full rounded-lg border border-[#c7c4d8] pr-11 pl-3.5 text-base text-[#1a1c1f] focus:border-[#645cff] focus:outline-none sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPasswords((prev) => ({
                        ...prev,
                        current: !prev.current,
                      }))
                    }
                    className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-[#777587] hover:text-[#1a1c1f]"
                    aria-label={
                      showPasswords.current
                        ? "Hide current password"
                        : "Show current password"
                    }
                  >
                    <span className="material-icons text-[20px]">
                      {showPasswords.current ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
                {passwordErrors.currentPassword && (
                  <p className="text-xs font-medium text-[#ba1a1a]">
                    {passwordErrors.currentPassword}
                  </p>
                )}
              </div>

              {/* New Password */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="new-password"
                  className="text-sm font-medium text-[#1a1c1f]"
                >
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="new-password"
                    type={showPasswords.next ? "text" : "password"}
                    value={passwordForm.newPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        newPassword: e.target.value,
                      }))
                    }
                    autoComplete="new-password"
                    placeholder="At least 8 characters with a number or symbol"
                    className="h-11 w-full rounded-lg border border-[#c7c4d8] pr-11 pl-3.5 text-base text-[#1a1c1f] focus:border-[#645cff] focus:outline-none sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPasswords((prev) => ({
                        ...prev,
                        next: !prev.next,
                      }))
                    }
                    className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-[#777587] hover:text-[#1a1c1f]"
                    aria-label={
                      showPasswords.next
                        ? "Hide new password"
                        : "Show new password"
                    }
                  >
                    <span className="material-icons text-[20px]">
                      {showPasswords.next ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
                {passwordErrors.newPassword && (
                  <p className="text-xs font-medium text-[#ba1a1a]">
                    {passwordErrors.newPassword}
                  </p>
                )}
              </div>

              {/* Confirm New Password */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="confirm-new-password"
                  className="text-sm font-medium text-[#1a1c1f]"
                >
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    id="confirm-new-password"
                    type={showPasswords.confirm ? "text" : "password"}
                    value={passwordForm.confirmPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                    autoComplete="new-password"
                    className="h-11 w-full rounded-lg border border-[#c7c4d8] pr-11 pl-3.5 text-base text-[#1a1c1f] focus:border-[#645cff] focus:outline-none sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPasswords((prev) => ({
                        ...prev,
                        confirm: !prev.confirm,
                      }))
                    }
                    className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-[#777587] hover:text-[#1a1c1f]"
                    aria-label={
                      showPasswords.confirm
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    <span className="material-icons text-[20px]">
                      {showPasswords.confirm ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
                {passwordErrors.confirmPassword && (
                  <p className="text-xs font-medium text-[#ba1a1a]">
                    {passwordErrors.confirmPassword}
                  </p>
                )}
              </div>

              <div className="mt-2 flex items-center justify-end gap-3 border-t border-[#eeedf3] pt-4">
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  className="cursor-pointer rounded-lg border border-[#dddce8] bg-white px-4 py-2 text-sm font-medium text-[#464555] hover:bg-[#f3f3f7]"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={passwordSubmitting}
                  className="cursor-pointer rounded-lg bg-[#645cff] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4a3fe5] disabled:opacity-60"
                >
                  {passwordSubmitting ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
