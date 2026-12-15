import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import { resetPassword } from "../api/auth";
import { validateResetPassword } from "../utils/validators";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const tokenFromUrl = searchParams.get("token") || "";

  const [form, setForm] = useState({
    token: tokenFromUrl,
    newPassword: "",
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

    const nextErrors = validateResetPassword(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await resetPassword({
        token: form.token.trim(),
        newPassword: form.newPassword,
        confirmPassword: form.confirmPassword,
      });
      navigate("/login", { state: { passwordReset: true } });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Set a new password"
      subtitle="Choose a strong new password for your CookConnect account"
      footer={
        <>
          Need a fresh link?{" "}
          <Link
            to="/forgot-password"
            className="font-medium text-brand-600 transition-colors hover:text-brand-700"
          >
            Request reset link
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert>{serverError}</Alert>

        {tokenFromUrl ? (
          <div className="flex items-center gap-2 rounded-lg border border-[#a7f3d0] bg-[#ecfdf5] px-3.5 py-2.5 text-xs font-medium text-[#047857]">
            <span className="material-icons text-[16px]" aria-hidden="true">
              verified
            </span>
            <span>Reset token loaded from your recovery link.</span>
          </div>
        ) : (
          <Input
            id="reset-token"
            name="token"
            label="Reset Token"
            placeholder="Paste your reset token"
            value={form.token}
            onChange={handleChange}
            error={errors.token}
          />
        )}

        <PasswordInput
          id="new-password"
          name="newPassword"
          label="New Password"
          placeholder="Create a strong password (min. 8 characters)"
          hint="At least 8 characters with a number or symbol"
          autoComplete="new-password"
          value={form.newPassword}
          onChange={handleChange}
          error={errors.newPassword}
        />

        <PasswordInput
          id="confirm-new-password"
          name="confirmPassword"
          label="Confirm New Password"
          placeholder="Re-enter your new password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />

        <Button type="submit" className="mt-1 w-full" disabled={submitting}>
          <span>{submitting ? "Updating password..." : "Reset Password"}</span>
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
