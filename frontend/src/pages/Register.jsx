import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";
import { validateRegister } from "../utils/validators";

const signUpHighlights = [
  { icon: "restaurant_menu", text: "Share your signature dishes" },
  { icon: "bookmark", text: "Bookmark community favourites" },
  { icon: "local_fire_department", text: "Join themed cook-offs" },
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateRegister(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await register({
        fullName: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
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
