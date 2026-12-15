import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";
import { validateLogin } from "../utils/validators";

export default function Login() {
  const { login } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({
    email: "",
    password: "",
    keepLoggedIn: false,
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, type, value, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateLogin(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await login({
        email: form.email.trim(),
        password: form.password,
        keepLoggedIn: form.keepLoggedIn,
      });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Welcome back!"
      subtitle="Log in to continue to CookConnect"
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            className="font-medium text-brand-600 transition-colors hover:text-brand-700"
          >
            Sign Up
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {location.state?.registered && (
          <Alert type="success">Account created. You can log in now.</Alert>
        )}
        {location.state?.passwordReset && (
          <Alert type="success">
            Password reset successfully. Log in with your new password.
          </Alert>
        )}
        <Alert>{serverError}</Alert>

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
          labelRight={
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-brand-600 transition-colors hover:text-brand-700"
            >
              Forgot password?
            </Link>
          }
          placeholder="Enter your password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        <label className="flex cursor-pointer items-center gap-2 text-sm text-[#464555]">
          <input
            type="checkbox"
            name="keepLoggedIn"
            checked={form.keepLoggedIn}
            onChange={handleChange}
            className="size-4 rounded border-[#c7c4d8] accent-brand-600"
          />
          <span>Keep me logged in</span>
        </label>

        <Button type="submit" className="mt-1 w-full" disabled={submitting}>
          <span>{submitting ? "Logging in..." : "Log In"}</span>
          {!submitting && (
            <span className="material-icons text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          )}
        </Button>

        <div className="relative flex items-center justify-center py-1">
          <div className="w-full border-t border-[#c7c4d8]" />
          <span className="absolute bg-white px-3 text-xs text-[#777587]">
            OR
          </span>
        </div>
      </form>
    </AuthCard>
  );
}
