import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";
import { validateRegister } from "../utils/validators";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_AVATAR_SIZE = 2 * 1024 * 1024;

const signUpHighlights = [
  { icon: "restaurant_menu", text: "Share your signature dishes" },
  { icon: "bookmark", text: "Bookmark community favourites" },
  { icon: "local_fire_department", text: "Join themed cook-offs" },
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  function handleAvatarChange(e) {
    const chosen = e.target.files?.[0];
    if (!chosen) {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
      setAvatarFile(null);
      setAvatarPreview("");
      return;
    }

    if (!ALLOWED_TYPES.includes(chosen.type)) {
      setErrors((prev) => ({
        ...prev,
        avatar: "Please upload a JPG, PNG, or WebP image",
      }));
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (chosen.size > MAX_AVATAR_SIZE) {
      setErrors((prev) => ({
        ...prev,
        avatar: "Profile picture must be smaller than 2 MB",
      }));
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(chosen);
    setAvatarPreview(URL.createObjectURL(chosen));
    setErrors((prev) => ({ ...prev, avatar: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");

    const nextErrors = validateRegister(form);
    if (!avatarFile) {
      nextErrors.avatar = "Profile picture is required to create an account";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append("fullName", form.name.trim());
      payload.append("email", form.email.trim());
      payload.append("password", form.password);
      payload.append("confirmPassword", form.confirmPassword);
      payload.append("avatar", avatarFile);

      await register(payload);
      navigate("/login", { state: { registered: true } });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join the CookConnect community"
      highlights={signUpHighlights}
      accentBullets
      footer={
        <div className="flex flex-col gap-5">
          <p className="text-sm text-[#464555]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-brand-600 transition-colors hover:text-brand-700"
            >
              Log In
            </Link>
          </p>
          <p className="border-t border-[#e9e7ef] pt-4 text-xs leading-relaxed font-medium text-[#777587]">
            By creating an account, you agree to our{" "}
            <Link
              to="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#1a1c1f] hover:text-brand-600"
            >
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link
              to="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#1a1c1f] hover:text-brand-600"
            >
              Terms of Service
            </Link>
            .
          </p>
        </div>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert>{serverError}</Alert>

        {/* Mandatory Profile Picture Picker */}
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-[#1a1c1f]">
            Profile Picture <span className="text-[#ba1a1a]">*</span>
          </span>
          <div className="flex items-center gap-3.5 rounded-xl border border-[#c7c4d8] bg-[#f9f9fb] p-3">
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="Selected profile preview"
                className="size-14 shrink-0 rounded-full object-cover ring-2 ring-brand-600"
              />
            ) : (
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                <span className="material-icons text-[26px]" aria-hidden="true">
                  add_a_photo
                </span>
              </span>
            )}
            <div className="min-w-0 flex-1">
              <input
                ref={fileInputRef}
                id="register-avatar"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#c7c4d8] bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 transition-colors hover:border-brand-600 hover:bg-[#f6f5ff]"
              >
                <span className="material-icons text-[16px]" aria-hidden="true">
                  upload
                </span>
                <span>{avatarFile ? "Change Photo" : "Upload Photo"}</span>
              </button>
              <p className="mt-1 truncate text-xs text-[#777587]">
                {avatarFile
                  ? avatarFile.name
                  : "Required: JPG, PNG, or WebP (max 2 MB)"}
              </p>
            </div>
          </div>
          {errors.avatar && (
            <p className="text-xs font-medium text-[#ba1a1a]">{errors.avatar}</p>
          )}
        </div>

        <Input
          id="name"
          name="name"
          label="Full Name"
          placeholder="Jane Doe"
          autoComplete="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
        />

        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />

        <PasswordInput
          id="password"
          name="password"
          label="Password"
          placeholder="Min. 8 characters"
          hint="At least 8 characters with a number or symbol"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm Password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />

        <Button type="submit" className="mt-2 w-full" disabled={submitting}>
          <span>{submitting ? "Creating account..." : "Sign Up"}</span>
          {!submitting && (
            <span className="material-icons text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          )}
        </Button>
      </form>
    </AuthCard>
  );
}
