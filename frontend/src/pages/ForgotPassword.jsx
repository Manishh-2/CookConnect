import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { forgotPassword } from "../api/auth";
import { validateForgotPassword } from "../utils/validators";

const recoveryHighlights = [
  { icon: "mark_email_read", text: "Secure 15-minute reset link" },
  { icon: "enhanced_encryption", text: "SHA-256 hashed single-use token" },
  { icon: "verified_user", text: "Existing sessions cleared after reset" },
];

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [devResetToken, setDevResetToken] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setEmail(e.target.value);
    if (errors.email) {
      setErrors({});
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    setSuccessMessage("");
    setDevResetToken("");

    const nextErrors = validateForgotPassword({ email });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const data = await forgotPassword(email.trim());
      setSuccessMessage(
        data.message ||
          "If an account with that email exists, a password reset link has been sent.",
      );
      if (data.resetToken) {
        setDevResetToken(data.resetToken);
      }
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a password reset link"
      highlights={recoveryHighlights}
      footer={
        <>
          Remember your password?{" "}
          <Link
            to="/login"
            className="font-medium text-brand-600 transition-colors hover:text-brand-700"
          >
            Back to Log In
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <Alert type="success">{successMessage}</Alert>
        <Alert>{serverError}</Alert>

        {devResetToken && (
          <div className="flex flex-col gap-3 rounded-xl border border-[#c7c4d8] bg-[#f9f9fd] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-brand-700">
              <span className="material-icons text-[16px]" aria-hidden="true">
                vpn_key
              </span>
              <span>Development Reset Link Ready (valid 15 mins)</span>
            </div>
            <p className="text-xs leading-relaxed text-[#464555]">
              Since email delivery isn&apos;t enabled in local development, you
              can open your reset page directly below:
            </p>
            <Button
              as={Link}
              to={`/reset-password?token=${encodeURIComponent(devResetToken)}`}
              variant="outline"
              className="min-h-10 w-full text-xs"
            >
              <span>Reset Password Now</span>
              <span className="material-icons text-[16px]" aria-hidden="true">
                arrow_forward
              </span>
            </Button>
          </div>
        )}

        <Input
          id="forgot-email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
          onChange={handleChange}
          error={errors.email}
        />

        <Button type="submit" className="w-full" disabled={submitting}>
          <span>{submitting ? "Sending link..." : "Send Reset Link"}</span>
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
